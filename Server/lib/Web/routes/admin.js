/**
 * Rule the words! KKuTu Online
 * Copyright (C) 2017 JJoriping(op@jjo.kr)
 * 
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 * 
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 * 
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <http://www.gnu.org/licenses/>.
 */

var File = require("fs");
var MainDB = require("../db");
var GLOBAL = require("../../sub/global.json");
var JLog = require("../../sub/jjlog");
var PgEscape = require("pg-escape");
var Lizard = require("../../sub/lizard.js");
var Language = {
	'ko_KR': require("../lang/ko_KR.json"),
};

exports.run = function (Server, page, ctx) {

	Server.get("/gwalli", function (req, res) {
		if (!checkAdmin(req, res)) return;

		req.session.admin = true;
		page(req, res, "gwalli");
	});
	Server.get("/gwalli/injeong", function (req, res) {
		if (!checkAdmin(req, res)) return;

		MainDB.kkutu_injeong.find(['theme', { $not: "~" }]).limit(100).on(function ($list) {
			res.send({ list: $list });
		});
	});
	Server.get("/gwalli/word-request", function (req, res) {
		if (!checkAdmin(req, res)) return;
		var where = req.query.status == "all" ? "" : " WHERE status = 'pending'";

		MainDB.users.direct("SELECT id, user_id, nickname, word, lang, db, theme, note, status, created_at, handled_at FROM word_request" + where + " ORDER BY id DESC LIMIT 300", function (error, $res) {
			if (error) return res.json({ error: 500 });
			res.json({ list: $res.rows });
		}, true);
	});
	Server.post("/gwalli/word-request", function (req, res) {
		if (!checkAdmin(req, res)) return;
		if (req.body.pw != GLOBAL.PASS) return res.sendStatus(400);
		var status = req.body.status;
		var ids = String(req.body.ids || "").split(',').map(Number).filter(function (v) { return v > 0 && Math.floor(v) === v; });

		if (["approved", "rejected", "pending"].indexOf(status) == -1 || !ids.length) return res.sendStatus(400);
		MainDB.users.direct("UPDATE word_request SET status = " + PgEscape.literal(status) + ", handled_at = " + (status == "pending" ? "NULL" : "CURRENT_TIMESTAMP") + " WHERE id IN (" + ids.join(",") + ")", function (error, $res) {
			if (error) return res.json({ error: 500 });
			JLog.log("[단어 요청 처리] " + ids.join(",") + " → " + status);
			res.json({ affected: $res.rowCount });
		}, true);
	});
	Server.get("/gwalli/gamsi", function (req, res) {
		if (!checkAdmin(req, res)) return;

		MainDB.users.findOne(['_id', req.query.id]).limit(['server', true]).on(function ($u) {
			if (!$u) return res.sendStatus(404);
			var data = { _id: $u._id, server: $u.server };

			MainDB.session.findOne(['profile.id', $u._id]).limit(['profile', true]).on(function ($s) {
				if ($s) data.title = $s.profile.title || $s.profile.name;
				res.send(data);
			});
		});
	});
	Server.get("/gwalli/users", function (req, res) {
		if (!checkAdmin(req, res)) return;

		if (req.query.name) {
			MainDB.session.find(['profile.title', req.query.name]).on(function ($u) {
				if ($u) return onSession($u);
				MainDB.session.find(['profile.name', req.query.name]).on(function ($u) {
					if ($u) return onSession($u);
					res.sendStatus(404);
				});
			});
		} else {
			MainDB.users.findOne(['_id', req.query.id]).on(function ($u) {
				if ($u) return res.send({ list: [$u] });
				res.sendStatus(404);
			});
		}
		function onSession(list) {
			var board = {};

			Lizard.all(list.map(function (v) {
				if (board[v.profile.id]) return null;
				else {
					board[v.profile.id] = true;
					return getProfile(v.profile.id);
				}
			})).then(function (data) {
				res.send({ list: data });
			});
		}
		function getProfile(id) {
			var R = new Lizard.Tail();

			if (id) MainDB.users.findOne(['_id', id]).on(function ($u) {
				R.go($u);
			}); else R.go(null);
			return R;
		}
	});
	Server.get("/gwalli/kkutudb/:word", function (req, res) {
		if (!checkAdmin(req, res)) return;

		var TABLE = getKKuTuTable(req.query.lang, req.query.db);
		var word = decodeURIComponent(req.params.word);

		if (!TABLE) return res.sendStatus(400);
		if (!TABLE.findOne) return res.sendStatus(400);
		TABLE.findOne(['_id', word]).on(function ($doc) {
			res.send($doc);
		});
	});
	Server.get("/gwalli/kkututheme", function (req, res) {
		if (!checkAdmin(req, res)) return;

		var TABLE = getKKuTuTable(req.query.lang, req.query.db);

		if (!TABLE) return res.sendStatus(400);
		if (!TABLE.find) return res.sendStatus(400);
		TABLE.find(['theme', new RegExp(req.query.theme)]).limit(['_id', true]).on(function ($docs) {
			res.send({ list: $docs.map(v => v._id) });
		});
	});
	Server.get("/gwalli/kkutuhot", function (req, res) {
		if (!checkAdmin(req, res)) return;

		File.readFile(GLOBAL.KKUTUHOT_PATH, function (err, file) {
			if (err || !file) return res.sendStatus(400);

			var data = JSON.parse(file.toString());

			parseKKuTuHot().then(function ($kh) {
				res.send({ prev: data, data: $kh });
			});
		});
	});
	Server.get("/gwalli/shop/:key", function (req, res) {
		if (!checkAdmin(req, res)) return;

		var q = (req.params.key == "~ALL") ? undefined : ['_id', req.params.key];

		MainDB.kkutu_shop.find(q).on(function ($docs) {
			MainDB.kkutu_shop_desc.find(q).on(function ($desc) {
				res.send({ goods: $docs, desc: $desc });
			});
		});
	});
	Server.post("/gwalli/injeong", function (req, res) {
		if (!checkAdmin(req, res)) return;
		if (req.body.pw != GLOBAL.PASS) return res.sendStatus(400);

		var list = JSON.parse(req.body.list).list;
		var themes;

		list.forEach(function (v) {
			if (v.ok) {
				req.body.nof = true;
				req.body.lang = "ko";
				v.theme.split(',').forEach(function (w, i) {
					setTimeout(function (lid, x) {
						req.body.list = lid;
						req.body.theme = x;
						onKKuTuDB(req, res);
					}, i * 1000, v._id.replace(/[^가-힣0-9]/g, ""), w);
				});
			} else {
				MainDB.kkutu_injeong.update(['_id', v._origin]).set(['theme', "~"]).on();
			}
			// MainDB.kkutu_injeong.remove([ '_id', v._origin ]).on();
		});
		res.sendStatus(200);
	});
	Server.get("/gwalli/kkutusearch", function (req, res) {
		if (!checkAdmin(req, res)) return;

		var TABLE = getKKuTuTable(req.query.lang, req.query.db);
		var q = String(req.query.q || "").trim();
		var esc = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		var cond;

		if (!TABLE || !TABLE.find || !q) return res.sendStatus(400);
		switch (req.query.mode) {
			case 'theme': cond = ['theme', new RegExp("(^|,)\\s*" + esc + "\\s*(,|$)")]; break;
			case 'start': cond = ['_id', new RegExp("^" + esc)]; break;
			case 'word': cond = ['_id', new RegExp(esc)]; break;
			default: return res.sendStatus(400);
		}
		TABLE.find(cond).limit(['_id', true]).on(function ($docs) {
			res.send({ list: ($docs || []).map(function (v) { return v._id; }).sort(), more: false });
		});
	});
	Server.post("/gwalli/kkutudb-delete", function (req, res) {
		if (!checkAdmin(req, res)) return;
		if (req.body.pw != GLOBAL.PASS) return res.sendStatus(400);

		var TABLE = getKKuTuTable(req.body.lang, req.body.db);
		var list;

		try { list = JSON.parse(req.body.list); } catch (e) { return res.sendStatus(400); }
		if (!TABLE || !TABLE.remove || !Array.isArray(list)) return res.sendStatus(400);
		list = list.filter(function (v) { return typeof v == 'string' && v.length; });
		if (!list.length) return res.sendStatus(400);

		var theme = typeof req.body.theme == 'string' ? req.body.theme.trim() : "";

		if (!theme) return TABLE.find(['_id', { $in: list }]).limit(['_id', true]).on(function ($docs) {
			var found = ($docs || []).map(function (v) { return v._id; });

			if (!found.length) return res.send({ result: 200, deleted: 0, trimmed: 0, failed: [] });
			TABLE.remove(['_id', { $in: found }]).on(function () {
				noticeAdmin(req, "단어 일괄 삭제", req.body.lang + "/" + req.body.db, found.length + "개", found.slice(0, 20).join(",") + (found.length > 20 ? "..." : ""));
				res.send({ result: 200, deleted: found.length, trimmed: 0, failed: [] });
			});
		});

		TABLE.find(['_id', { $in: list }]).limit(['_id', true], ['mean', true], ['type', true], ['theme', true]).on(function ($docs) {
			var dels = [], ups = [], failed = [];
			var tbl = PgEscape.ident(TABLE.source);
			var sql = [];

			($docs || []).forEach(function (row) {
				var change;

				try { change = removeThemeFromWord(row, theme); } catch (e) {
					failed.push(row._id);
					return;
				}
				if (!change) return;
				if (change.deleteWord) dels.push(row._id);
				else ups.push({ id: row._id, mean: change.mean, type: change.type, theme: change.theme });
			});
			if (!dels.length && !ups.length) return res.send({ result: 200, deleted: 0, trimmed: 0, failed: failed });

			if (dels.length) sql.push("DELETE FROM " + tbl + " WHERE _id IN (" + dels.map(function (v) { return PgEscape.literal(v); }).join(",") + ")");
			if (ups.length) sql.push("UPDATE " + tbl + " AS t SET mean = v.mean, type = v.type, theme = v.theme FROM (VALUES " +
				ups.map(function (u) {
					return "(" + [u.id, u.mean, u.type, u.theme].map(function (v) { return PgEscape.literal(v); }).join(",") + ")";
				}).join(",") + ") AS v(id, mean, type, theme) WHERE t._id = v.id");

			TABLE.direct(sql.join("; "), function (err) {
				if (err) {
					JLog.error("주제 뜻 삭제 오류: " + err.toString());
					return res.status(500).send({ error: 500 });
				}
				noticeAdmin(req, "주제 뜻 삭제", req.body.lang + "/" + req.body.db, "주제 " + theme, "단어 삭제 " + dels.length + "개", "뜻만 제거 " + ups.length + "개", "실패 " + failed.length + "개");
				res.send({ result: 200, deleted: dels.length, trimmed: ups.length, failed: failed });
			}, true);
		});
	});
	Server.post("/gwalli/kkutudb", onKKuTuDB);
	function onKKuTuDB(req, res) {
		if (!checkAdmin(req, res)) return;
		if (req.body.pw != GLOBAL.PASS) return res.sendStatus(400);

		var theme = req.body.theme;
		var list = req.body.list;
		var TABLE = getKKuTuTable(req.body.lang, req.body.db);

		if (list) list = list.split(/[,\r\n]+/);
		else return res.sendStatus(400);
		if (!TABLE) return res.sendStatus(400);
		if (!TABLE.insert) return res.sendStatus(400);

		noticeAdmin(req, theme, list.length);
		list.forEach(function (item) {
			if (!item) return;
			item = item.trim();
			if (!item.length) return;
			TABLE.findOne(['_id', item]).on(function ($doc) {
				if (!$doc) return TABLE.insert(['_id', item], ['type', "INJEONG"], ['theme', theme], ['mean', "＂1＂"], ['flag', 2]).on();
				var means = $doc.mean.split(/＂[0-9]+＂/g).slice(1);
				var len = means.length;

				if (($doc.theme || "").indexOf(theme) == -1) {
					$doc.type += ",INJEONG";
					$doc.theme += "," + theme;
					$doc.mean += `＂${len + 1}＂`;
					TABLE.update(['_id', item]).set(['type', $doc.type], ['theme', $doc.theme], ['mean', $doc.mean]).on();
				} else {
					JLog.warn(`단어 '${item}'에는 이미 '${theme}'라는 주제가 있습니다!`);
				}
			});
		});
		if (!req.body.nof) res.sendStatus(200);
	}
	Server.post("/gwalli/kkutudb/:word", function (req, res) {
		if (!checkAdmin(req, res)) return;
		if (req.body.pw != GLOBAL.PASS) return res.sendStatus(400);
		var TABLE = getKKuTuTable(req.body.lang, req.body.db);
		var data = JSON.parse(req.body.data);
		var word = decodeURIComponent(req.params.word);

		if (!TABLE) return res.sendStatus(400);
		if (!TABLE.upsert) return res.sendStatus(400);

		noticeAdmin(req, data._id);
		if (data.mean == "") {
			TABLE.remove(['_id', data._id]).on(function ($res) {
				res.send($res.toString());
			});
		} else {
			TABLE.upsert(['_id', data._id]).set(['flag', data.flag], ['type', data.type], ['theme', data.theme], ['mean', data.mean]).on(function ($res) {
				res.send($res.toString());
			});
		}
	});
	Server.post("/gwalli/kkutuhot", function (req, res) {
		if (!checkAdmin(req, res)) return;
		if (req.body.pw != GLOBAL.PASS) return res.sendStatus(400);

		noticeAdmin(req);
		parseKKuTuHot().then(function ($kh) {
			var i, j, obj = {};

			for (i in $kh) {
				for (j in $kh[i]) {
					obj[$kh[i][j]._id] = $kh[i][j].hit;
				}
			}
			File.writeFile(GLOBAL.KKUTUHOT_PATH, JSON.stringify(obj), function (err) {
				res.send(err);
			});
		});
	});
	Server.post("/gwalli/users", function (req, res) {
		if (!checkAdmin(req, res)) return;
		if (req.body.pw != GLOBAL.PASS) return res.sendStatus(400);

		var list = JSON.parse(req.body.list).list;

		list.forEach(function (item) {
			MainDB.users.upsert(['_id', item._id]).set(item).on();
		});
		res.sendStatus(200);
	});
	Server.post("/gwalli/shop", function (req, res) {
		if (!checkAdmin(req, res)) return;
		if (req.body.pw != GLOBAL.PASS) return res.sendStatus(400);

		var list = JSON.parse(req.body.list).list;

		list.forEach(function (item) {
			item.core.options = JSON.parse(item.core.options);
			MainDB.kkutu_shop.upsert(['_id', item._id]).set(item.core).on();
			MainDB.kkutu_shop_desc.upsert(['_id', item._id]).set(item.text).on();
		});
		MainDB.kkutu_shop_desc.refreshLanguage(Language);
		res.sendStatus(200);
	});

	Server.post("/gwalli/shop/delete", function (req, res) {
		if (!checkAdmin(req, res)) return;
		if (req.body.pw != GLOBAL.PASS) return res.sendStatus(400);

		var id = req.body.id;

		if (typeof id != 'string' || !id) return res.sendStatus(400);
		var lit = PgEscape.literal(id);
		var steps = [
			"UPDATE users SET box = (box::jsonb - " + lit + ")::json WHERE box IS NOT NULL AND box::jsonb ? " + lit,
			"UPDATE users SET equip = (SELECT COALESCE(jsonb_object_agg(e.key, e.value), '{}'::jsonb) FROM jsonb_each(equip::jsonb) e WHERE e.value <> to_jsonb(" + lit + "::text))::json " +
				"WHERE equip IS NOT NULL AND EXISTS (SELECT 1 FROM jsonb_each(equip::jsonb) e WHERE e.value = to_jsonb(" + lit + "::text))",
			"DELETE FROM item_enhance WHERE item_id = " + lit,
			"UPDATE profile_badge SET badges = (SELECT jsonb_agg(CASE WHEN b = to_jsonb(" + lit + "::text) THEN 'null'::jsonb ELSE b END) FROM jsonb_array_elements(badges::jsonb) b)::text " +
				"WHERE badges::jsonb @> jsonb_build_array(" + lit + "::text)"
		];

		MainDB.kkutu_shop.remove(['_id', id]).on(function () {
			MainDB.kkutu_shop_desc.remove(['_id', id]).on(function () {
				MainDB.kkutu_shop_desc.refreshLanguage(Language);
				runStep(0, 0);
			});
		});
		function runStep(i, affected) {
			if (i >= steps.length) {
				if (ctx && ctx.broadcastGameServers) ctx.broadcastGameServers('shop-remove', { id: id });
				noticeAdmin(req, "상점 아이템 삭제", id, "보관함 정리 " + affected + "명");
				return res.send({ result: 200, affected: affected });
			}
			MainDB.users.direct(steps[i], function (err, $res) {
				if (err) {
					JLog.error("상점 아이템 삭제 정리 오류: " + err.toString());
					return res.status(500).send({ error: 500, step: i });
				}
				runStep(i + 1, i == 0 ? ($res.rowCount || 0) : affected);
			}, true);
		}
	});
};;
var MEANING_MARKER = /＂\d+＂/g;
function splitMeanings(mean) {
	var markers = Array.from(String(mean || "").matchAll(MEANING_MARKER));

	if (!markers.length) throw new Error('뜻 구분자를 찾을 수 없습니다.');
	return markers.map(function (match, index) {
		var end = index + 1 < markers.length ? markers[index + 1].index : mean.length;

		return { marker: match[0], body: mean.slice(match.index + match[0].length, end) };
	});
}
function removeThemeFromWord(row, theme) {
	var meanings = splitMeanings(row.mean);
	var types = String(row.type || '').split(',');
	var themes = String(row.theme || '').split(',');
	var retained;

	if (themes.length !== meanings.length || types.length !== meanings.length) {
		throw new Error('뜻(' + meanings.length + '), type(' + types.length + '), theme(' + themes.length + ') 항목 수가 일치하지 않습니다.');
	}
	retained = meanings.map(function (meaning, index) {
		return { meaning: meaning, type: types[index], theme: themes[index] };
	}).filter(function (entry) { return entry.theme.trim() !== theme; });

	if (retained.length === meanings.length) return null;
	if (!retained.length) return { deleteWord: true };
	return {
		deleteWord: false,
		mean: retained.map(function (entry, index) { return '＂' + (index + 1) + '＂' + entry.meaning.body; }).join(''),
		type: retained.map(function (entry) { return entry.type; }).join(','),
		theme: retained.map(function (entry) { return entry.theme; }).join(',')
	};
}
function noticeAdmin(req, ...args) {
	JLog.info(`[운영자] ${req.originalUrl} ${req.ip} | ${args.join(' | ')}`);
}
function getKKuTuTable(lang, db) {
	if (lang === "ko" && ["g", "p", "u"].indexOf(db) !== -1) return MainDB.kkutu[lang + "_" + db];
	return MainDB.kkutu[lang];
}
function checkAdmin(req, res) {
	if (global.isPublic) {
		if (req.session.profile) {
			if (GLOBAL.ADMIN.indexOf(req.session.profile.id) == -1) {
				req.session.admin = false;
				return res.send({ error: 400 }), false;
			}
		} else {
			req.session.admin = false;
			return res.send({ error: 400 }), false;
		}
	}
	return true;
}
function parseKKuTuHot() {
	var R = new Lizard.Tail();

	Lizard.all([
		query(`SELECT * FROM kkutu_ko WHERE hit > 0 ORDER BY hit DESC LIMIT 50`),
		query(`SELECT * FROM kkutu_ko WHERE _id ~ '^...$' AND hit > 0 ORDER BY hit DESC LIMIT 50`),
		query(`SELECT * FROM kkutu_ko WHERE type = 'INJEONG' AND hit > 0 ORDER BY hit DESC LIMIT 50`),
		query(`SELECT * FROM kkutu_en WHERE hit > 0 ORDER BY hit DESC LIMIT 50`)
	]).then(function ($docs) {
		R.go($docs);
	});
	function query(q) {
		var R = new Lizard.Tail();

		MainDB.kkutu['ko'].direct(q, function (err, $docs) {
			if (err) return JLog.error(err.toString());
			R.go($docs.rows);
		});
		return R;
	}
	return R;
}