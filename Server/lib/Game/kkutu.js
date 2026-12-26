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

var GUEST_PERMISSION;
var Cluster = require("cluster");
var Const = require('../const');
var Lizard = require('../sub/lizard');
var JLog = require('../sub/jjlog');
var PgEscape = require('pg-escape');
var PENALTY = {};
// 망할 셧다운제 var Ajae = require("../sub/ajae");
var DB;
var SHOP;
var DIC;
var ROOM;
var _rid;
var Rule;
var guestProfiles = [];
var CHAN;
var channel = process.env['CHANNEL'] || 0;

const NUM_SLAVES = 4;
const GUEST_IMAGE = "/img/kkutu/guest.png";
const MAX_OKG = 18;
const PER_OKG = 600000;
const ROBOT_EXP_REWARD_MULTIPLIER = 0.1;

function getToday() {
	var now = new Date();
	var month = now.getMonth() + 1;
	var day = now.getDate();

	return [now.getFullYear(), month < 10 ? '0' + month : month, day < 10 ? '0' + day : day].join('-');
}

exports.NIGHT = false;
exports.init = function (_DB, _DIC, _ROOM, _GUEST_PERMISSION, _CHAN) {
	var i, k;

	DB = _DB;
	DIC = _DIC;
	ROOM = _ROOM;
	GUEST_PERMISSION = _GUEST_PERMISSION;
	CHAN = _CHAN;
	_rid = 100;
	// 망할 셧다운제 if(Cluster.isMaster) setInterval(exports.processAjae, 60000);
	DB.kkutu_shop.find().on(function ($shop) {
		SHOP = {};

		$shop.forEach(function (item) {
			SHOP[item._id] = item;
		});
	});
	Rule = {};
	for (i in Const.RULE) {
		k = Const.RULE[i].rule;
		Rule[k] = require(`./games/${k.toLowerCase()}`);
		Rule[k].init(DB, DIC);
	}
};
/* 망할 셧다운제
exports.processAjae = function(){
	var i;
	
	exports.NIGHT = (new Date()).getHours() < 6;
	if(exports.NIGHT){
		for(i in DIC){
			if(!DIC[i].isAjae){
				DIC[i].sendError(440);
				DIC[i].socket.close();
			}
		}
	}
};
*/
exports.getUserList = function () {
	var i, res = {};

	for (i in DIC) {
		res[i] = DIC[i].getData();
	}

	return res;
};
exports.getRoomList = function () {
	var i, res = {};

	for (i in ROOM) {
		res[i] = ROOM[i].getData();
	}

	return res;
};
exports.narrate = function (list, type, data) {
	list.forEach(function (v) {
		if (DIC[v]) DIC[v].send(type, data);
	});
};
exports.publish = function (type, data, _room) {
	var i;

	if (Cluster.isMaster) {
		for (i in DIC) {
			DIC[i].send(type, data);
		}
	} else if (Cluster.isWorker) {
		if (type == "room") process.send({ type: "room-publish", data: data, password: _room });
		else for (i in DIC) {
			DIC[i].send(type, data);
		}
	}
};
exports.Robot = function (target, place, level) {
	var my = this;

	my.id = target + place + Math.floor(Math.random() * 1000000000);
	my.robot = true;
	my.game = {};
	my.data = {};
	my.place = place;
	my.target = target;
	my.equip = { robot: true };

	my.getData = function () {
		return {
			id: my.id,
			robot: true,
			game: my.game,
			data: my.data,
			place: my.place,
			target: target,
			equip: my.equip,
			level: my.level,
			ready: true
		};
	};
	my.setLevel = function (level) {
		my.level = level;
		my.data.score = Math.pow(10, level + 2);
	};
	my.setTeam = function (team) {
		my.game.team = team;
	};
	my.send = function () { };
	my.obtain = function () { };
	my.invokeWordPiece = function (text, coef) { };
	my.publish = function (type, data, noBlock) {
		var i;

		if (my.target == null) {
			for (i in DIC) {
				if (DIC[i].place == place) DIC[i].send(type, data);
			}
		} else if (DIC[my.target]) {
			DIC[my.target].send(type, data);
		}
	};
	my.chat = function (msg, code) {
		my.publish('chat', { value: msg });
	};
	my.setLevel(level);
	my.setTeam(0);
};
exports.Data = function (data) {
	var i, j;

	if (!data) data = {};

	this.score = data.score || 0;
	this.playTime = data.playTime || 0;
	this.connectDate = data.connectDate || 0;
	this.record = {};
	for (i in Const.GAME_TYPE) {
		this.record[j = Const.GAME_TYPE[i]] = data.record ? (data.record[Const.GAME_TYPE[i]] || [0, 0, 0, 0]) : [0, 0, 0, 0];
		if (!this.record[j][3]) this.record[j][3] = 0;
	}
	// 전, 승, 점수
};
function snapshotSync(data, money) {
	var r = {}, i;

	for (i in data.record) r[i] = data.record[i].slice();
	return {
		score: Number(data.score) || 0,
		playTime: Number(data.playTime) || 0,
		connectDate: data.connectDate,
		record: r,
		money: Number(money) || 0
	};
}
function numSql(expr) {
	return "COALESCE((" + expr + ")::numeric, 0)";
}
function maskRoomChat(room, msg) {
	var rule;

	if (!room || !room.gaming || !room.rule || typeof msg != 'string') return msg;
	if (!(rule = Rule[room.rule.rule]) || !rule.maskChat) return msg;
	return rule.maskChat.call(room, msg);
}
exports.removeShopItem = function (id) {
	var i, o, part;

	if (SHOP) delete SHOP[id];
	for (i in DIC) {
		o = DIC[i];
		if (!o || o.robot) continue;
		if (o.box && o.box.hasOwnProperty(id)) delete o.box[id];
		if (o.equip) for (part in o.equip) if (o.equip[part] == id) delete o.equip[part];
	}
};
exports.WebServer = function (socket) {
	var my = this;

	my.socket = socket;

	my.send = function (type, data) {
		var i, r = data || {};

		r.type = type;

		if (socket.readyState == 1) socket.send(JSON.stringify(r));
	};
	my.onWebServerMessage = function (msg) {
		try { msg = JSON.parse(msg); } catch (e) { return; }

		switch (msg.type) {
			case 'seek':
				my.send('seek', { value: Object.keys(DIC).length });
				break;
			case 'narrate-friend':
				exports.narrate(msg.list, 'friend', { id: msg.id, s: msg.s, stat: msg.stat });
				break;
			case 'shop-remove':
				if (typeof msg.id != 'string' || !msg.id) break;
				DB.kkutu_shop.findOne(['_id', msg.id]).on(function ($item) {
					var i;

					if ($item) return;
					exports.removeShopItem(msg.id);
					if (CHAN) for (i in CHAN) CHAN[i].send({ type: "shop-remove", id: msg.id });
				});
				break;
			default:
		}
	};
	socket.on('message', my.onWebServerMessage);
};
exports.Client = function (socket, profile, sid) {
	var my = this;
	var gp, okg;

	const isGuest = !profile || !profile.id || profile.guest === true || profile.id === sid;

	if (profile && profile.id && !isGuest) {
		my.id = profile.id;
		my.profile = profile;
		/* 망할 셧다운제
		if(Cluster.isMaster){
			my.isAjae = Ajae.checkAjae(profile.birth, profile._age);
		}else{
			my.isAjae = true;
		}
		my._birth = profile.birth;
		my._age = profile._age;
		delete my.profile.birth;
		delete my.profile._age;
		*/
		delete my.profile.token;
		delete my.profile.sid;

	} else {
		gp = guestProfiles.length > 0 ? guestProfiles[Math.floor(Math.random() * guestProfiles.length)] : null;

		my.id = "guest__" + sid;
		my.guest = true;
		my.isAjae = false;
		my.profile = {
			id: "guest__" + sid,
			title: getGuestName(sid),
			image: GUEST_IMAGE
		};
	}
	my.nickname = my.profile.title || my.profile.name;
	my.socket = socket;
	my.place = 0;
	my.team = 0;
	my.ready = false;
	my.game = {};

	my.subPlace = 0;
	my.error = false;
	my.blocked = false;
	my.spam = 0;
	my._pub = new Date();

	if (Cluster.isMaster) {
		my.onOKG = function (time) {
			// ?? 이럴 일이 없어야 한다.
		};
	} else {
		my.onOKG = function (time) {
			var d = getToday();
			var updated = false;

			if (my.guest) return;
			if (d != my.data.connectDate) {
				my.data.connectDate = d;
				my.data.playTime = 0;
				my.okgCount = 0;
			}
			my.data.playTime += time;

			while (my.data.playTime >= PER_OKG * (my.okgCount + 1)) {
				if (my.okgCount >= MAX_OKG) break;
				my.okgCount++;
				updated = true;
			}
			if (updated) {
				my.send('okg', { time: my.data.playTime, count: my.okgCount });
			}
		};
	}
	socket.on('close', function (code) {
		if (ROOM[my.place]) ROOM[my.place].go(my);
		if (my.subPlace) my.pracRoom.go(my);
		exports.onClientClosed(my, code);
	});
	socket.on('message', function (msg) {
		var data, room = ROOM[my.place];
		if (!my) return;
		if (!msg) return;

		try { data = JSON.parse(msg); } catch (e) { data = { error: 400 }; }
		if (!data || typeof data != 'object' || Array.isArray(data)) data = { error: 400 };
		if (data.type !== undefined && typeof data.type != 'string') return;
		var isPictureQuizEvent = data && data.type === 'pictureQuiz';
		if (!isPictureQuizEvent) JLog.log(`채널 @${channel} 메시지 #${my.id}: ${msg}`);
		if (Cluster.isWorker && !isPictureQuizEvent) process.send({ type: "tail-report", id: my.id, chan: channel, place: my.place, msg: data.error ? msg : data });
		if (Cluster.isMaster && exports.onClientLog) exports.onClientLog(my, data);

		if (data && data.type === 'ping') {
			my.send('pong', { t: data.t });
			return;
		}

		try {
			exports.onClientMessage(my, data);
		} catch (err) {
			JLog.warn(`채널 @${channel} 메시지 처리 실패 #${my.id}: ${err.toString()}`);
		}
	});
	/* 망할 셧다운제
	my.confirmAjae = function(input){
		if(Ajae.confirmAjae(input, my._birth, my._age)){
			DB.users.update([ '_id', my.id ]).set([ 'birthday', input.join('-') ]).on(function(){
				my.sendError(445);
			});
		}else{
			DB.users.update([ '_id', my.id ]).set([ 'black', `[${input.join('-')}] 생년월일이 올바르게 입력되지 않았습니다. 잠시 후 다시 시도해 주세요.` ]).on(function(){
				my.socket.close();
			});
		}
	};
	*/
	my.getData = function (gaming) {
		var o = {
			id: my.id,
			guest: my.guest,
			admin: my.admin,
			game: {
				ready: my.ready,
				form: my.form,
				team: my.team,
				practice: my.subPlace,
				score: my.game.score,
				item: my.game.item
			}
		};
		if (!gaming) {
			o.nickname = my.nickname;
			o.fixed = !!my.fixedNick;
			o.exordial = my.exordial;
			o.profile = my.profile;
			o.place = my.place;
			o.data = my.data;
			o.money = my.money;
			o.equip = my.equip;
		}
		return o;
	};
	my.updateProfile = function (data) {
		if (data.nickname) my.nickname = my.profile.title = my.profile.name = DIC[data.id].nickname = DIC[data.id].profile.title = DIC[data.id].profile.name = data.nickname;
		if (data.exordial) my.exordial = DIC[data.id].exordial = data.exordial;
	};
	my.send = function (type, data) {
		var i, r = data || {};

		r.type = type;

		if (socket.readyState == 1) socket.send(JSON.stringify(r));
	};
	my.sendError = function (code, msg) {
		my.send('error', { code: code, message: msg });
	};
	my.publish = function (type, data, noBlock) {
		var i;
		var now = new Date(), st = now - my._pub;
		if (my.admin) noBlock = true;
		if (!noBlock) {
			if (st <= Const.SPAM_ADD_DELAY) my.spam++;
			else if (st >= Const.SPAM_CLEAR_DELAY) my.spam = 0;
			if (my.spam >= Const.SPAM_LIMIT) {
				if (!my.blocked) my.numSpam = 0;
				my.blocked = true;
			}
			my._pub = now;
			if (my.blocked) {
				if (st < Const.BLOCKED_LENGTH) {
					if (++my.numSpam >= Const.KICK_BY_SPAM) {
						if (Cluster.isWorker) process.send({ type: "kick", target: my.id });
						return my.socket.close();
					}
					return my.send('blocked');
				} else {
					my.blocked = false;
					my.spam = 0;
				}
			}
		}
		data.profile = my.profile;
		if (my.subPlace && type != 'chat') my.send(type, data);
		else for (i in DIC) {
			if (DIC[i].place == my.place) DIC[i].send(type, data);
		}
		if (Cluster.isWorker && type == 'user') process.send({ type: "user-publish", data: data });
	};
	my.chat = function (msg, code) {
		if (my.noChat) return my.send('chat', { notice: true, code: 443 });
		if (!code && !my.admin) {
			var now = Date.now();
			if (my.lastMsg === msg && (now - (my.lastMsgTime || 0)) < 5000) {
				return my.send('chat', { notice: true, code: 461 });
			}
			my.lastMsg = msg;
			my.lastMsgTime = now;
		}

		if (!code) msg = maskRoomChat(my.subPlace ? my.pracRoom : ROOM[my.place], msg);
		my.publish('chat', { value: msg, notice: code ? true : false, code: code });
	};
	my.checkExpire = function () {
		var now = new Date();
		var d = getToday();
		var i, expired = [];
		var gr;

		now = now.getTime() * 0.001;
		if (d != my.data.connectDate) {
			my.data.connectDate = d;
			my.data.playTime = 0;
		}
		for (i in my.box) {
			if (!my.box[i]) {
				delete my.box[i];
				continue;
			}
			if (!my.box[i].expire) continue;
			if (my.box[i].expire < now) {
				for (gr in my.equip) if (my.equip[gr] == i) delete my.equip[gr];
				delete my.box[i];
				expired.push(i);
			}
		}
		if (expired.length) {
			my.send('expired', { list: expired });
			my.flush(my.box, my.equip);
		}
	};
	my.refresh = function () {
		var R = new Lizard.Tail();

		if (my.guest) {
			my.equip = {};
			my.data = new exports.Data();
			my.money = 0;
			my.friends = {};

			R.go({ result: 200 });
		} else DB.users.findOne(['_id', my.id]).on(function ($user) {
			var first = !$user;
			var black = first ? "" : $user.black;
			/* Enhanced User Block System [S] */
			const blockedUntil = (first || !$user.blockedUntil) ? null : $user.blockedUntil;
			/* Enhanced User Block System [E] */

			if (first) $user = { nickname: my.nickname, money: 0 };
			if (black == "null") black = false;
			if (black == "chat") {
				black = false;
				my.noChat = true;
			}
			/* 망할 셧다운제
			if(Cluster.isMaster && !my.isAjae){ // null일 수는 없다.
				my.isAjae = Ajae.checkAjae(($user.birthday || "").split('-'));
				if(my.isAjae === null){
					if(my._birth) my._checkAjae = setTimeout(function(){
						my.sendError(442);
						my.socket.close();
					}, 300000);
					else{
						my.sendError(441);
						my.socket.close();
						return;
					}
				}
			}*/
			my.nickname = $user.nickname;
			if (my.nickname) my.profile.title = my.profile.name = my.nickname;
			my.exordial = $user.exordial || "";
			my.equip = $user.equip || {};
			my.box = $user.box || {};
			my.data = new exports.Data($user.kkutu);
			my.money = Number($user.money);
			my._sync = first ? null : snapshotSync(my.data, my.money);
			my._flushSeq = (my._flushSeq || 0) + 1;
			my.friends = $user.friends || {};
			my.loadEnhance();
			if (first) {
				my.flush();
				DB.users.update(['_id', my.id]).set(['nickname', my.nickname || "별명 미지정"]).on(function ($body) {
					// TODO: 처리
					if (!my.nickname) JLog.warn(`OAuth로부터 별명을 받아오지 못한 유저가 있습니다. #${my.id}`);
				});
			} else {
				my.checkExpire();
				my.okgCount = Math.floor((my.data.playTime || 0) / PER_OKG);
			}
			DB.users.direct("SELECT 1 FROM nickname_fixed WHERE user_id = " + PgEscape.literal(my.id) + " AND nickname = " + PgEscape.literal(my.nickname || ""), function (fixedError, $fixed) {
				my.fixedNick = !fixedError && $fixed.rowCount > 0;
				/* Enhanced User Block System [S] */
				if (black) {
					if (blockedUntil) R.go({ result: 444, black: black, blockedUntil: blockedUntil });
					else R.go({ result: 444, black: black });
				}
				/* Enhanced User Block System [E] */
				else if (Cluster.isMaster && $user.server && !my.admin) R.go({ result: 409, black: $user.server });
				else if (exports.NIGHT && my.isAjae === false) R.go({ result: 440 });
				else R.go({ result: 200 });
			}, true);
		});
		return R;
	};
	my.flush = function (box, equip, friends) {
		var R = new Lizard.Tail();

		if (my.guest) {
			R.go({ id: my.id, prev: 0 });
			return R;
		}
		if (!my._sync || !my.data || isNaN(my.data.score) || isNaN(my.money)) {
			// DB에 아직 행이 없는 신규 유저: 통째로 저장
			DB.users.upsert(['_id', my.id]).set(
				!isNaN(my.money) ? ['money', my.money] : undefined,
				(my.data && !isNaN(my.data.score)) ? ['kkutu', my.data] : undefined,
				box ? ['box', my.box] : undefined,
				equip ? ['equip', my.equip] : undefined,
				friends ? ['friends', my.friends] : undefined
			).on(function () {
				if (my.data && !isNaN(my.data.score) && !isNaN(my.money)) my._sync = snapshotSync(my.data, my.money);
				R.go({ id: my.id, prev: null });
			});
			return R;
		}
		var base = my._sync;
		var sent = snapshotSync(my.data, my.money);
		var seq = my._flushSeq = (my._flushSeq || 0) + 1;
		var K = "COALESCE(kkutu::jsonb, '{}'::jsonb)";
		var k = K;
		var dPlay = (sent.connectDate == base.connectDate) ? (sent.playTime - base.playTime) : sent.playTime;
		var sets = [];
		var i, j, d, changed, mode;

		k = "jsonb_set(" + k + ", '{score}', to_jsonb(" + numSql("kkutu->>'score'") + " + " + (sent.score - base.score) + "), true)";
		k = "jsonb_set(" + k + ", '{playTime}', to_jsonb(CASE WHEN kkutu->>'connectDate' = " + PgEscape.literal(String(sent.connectDate)) +
			" THEN " + numSql("kkutu->>'playTime'") + " + " + dPlay + " ELSE " + sent.playTime + " END), true)";
		k = "jsonb_set(" + k + ", '{connectDate}', " + PgEscape.literal(JSON.stringify(sent.connectDate === undefined ? 0 : sent.connectDate)) + "::jsonb, true)";
		k = "jsonb_set(" + k + ", '{record}', COALESCE(" + K + "->'record', '{}'::jsonb), true)";
		for (mode in sent.record) {
			d = [];
			changed = false;
			for (j = 0; j < 4; j++) {
				d[j] = (sent.record[mode][j] || 0) - ((base.record[mode] && base.record[mode][j]) || 0);
				if (d[j]) changed = true;
			}
			if (!changed) continue;
			k = "jsonb_set(" + k + ", ARRAY['record', " + PgEscape.literal(mode) + "], jsonb_build_array(" + d.map(function (v, j) {
				return numSql("kkutu->'record'->" + PgEscape.literal(mode) + "->>" + j) + " + " + v;
			}).join(", ") + "), true)";
		}
		sets.push("kkutu = " + k + "::json");
		sets.push("money = COALESCE(money, 0) + " + (sent.money - base.money));
		if (box) sets.push("box = " + PgEscape.literal(JSON.stringify(my.box)) + "::json");
		if (equip) sets.push("equip = " + PgEscape.literal(JSON.stringify(my.equip)) + "::json");
		if (friends) sets.push("friends = " + PgEscape.literal(JSON.stringify(my.friends)) + "::json");

		my._sync = sent;
		DB.users.direct("WITH prev AS (SELECT rank FROM (" + DB.RANKED_SQL + ") ranked WHERE id = " + PgEscape.literal(my.id) + ") " +
			"UPDATE users SET " + sets.join(", ") + " WHERE _id = " + PgEscape.literal(my.id) +
			" RETURNING kkutu, money, (SELECT rank FROM prev) AS prev_rank",
			function (err, res) {
				var row, cur;

				if (err || !res.rows.length) {
					JLog.error(`정보 업데이트 실패 [${my.id}] ` + (err ? err.toString() : "행 없음"));
					return R.go({ id: my.id, prev: null });
				}
				row = res.rows[0];
				if (seq == my._flushSeq && row.kkutu) {
					cur = my.data;
					cur.score = (Number(row.kkutu.score) || 0) + (cur.score - sent.score);
					if (cur.connectDate == sent.connectDate) cur.playTime = (Number(row.kkutu.playTime) || 0) + (cur.playTime - sent.playTime);
					for (i in cur.record) if (row.kkutu.record && row.kkutu.record[i]) {
						for (j = 0; j < 4; j++) cur.record[i][j] = (Number(row.kkutu.record[i][j]) || 0) + ((cur.record[i][j] || 0) - (sent.record[i][j] || 0));
					}
					my.money = (Number(row.money) || 0) + (my.money - sent.money);
					my._sync = snapshotSync({
						score: Number(row.kkutu.score) || 0,
						playTime: Number(row.kkutu.playTime) || 0,
						connectDate: row.kkutu.connectDate,
						record: row.kkutu.record || {}
					}, row.money);
				}
				JLog.log(`정보 업데이트됨 [${my.id}] 점수=${my.data.score} 핑=${my.money}`);
				R.go({ id: my.id, prev: row.prev_rank === null ? null : Number(row.prev_rank) });
			}, true);
		return R;
	};
	my.invokeWordPiece = function (text, coef) {
		if (!my.game.wpc) return;
		var v;

		if (Math.random() <= 0.04 * coef) {
			v = text.charAt(Math.floor(Math.random() * text.length));
			if (!v.match(/[a-z가-힣]/)) return;
			my.game.wpc.push(v);
		}
	};
	my.enter = function (room, spec, pass) {
		if (PENALTY[my.id]) {
			var now = Date.now();
			if (PENALTY[my.id]) {
				var now = Date.now();
				if (PENALTY[my.id].until > now) {
					var remain = Math.ceil((PENALTY[my.id].until - now) / 1000);
					return my.send('error', { code: 459, time: remain });
				} else {
					delete PENALTY[my.id]
				}
			}
		}
		var $room, i;

		if (my.place) {
			my.send('roomStuck');
			JLog.warn(`방 ${room.id}에 이미 있는 장소 ${my.place}에서 ${my.id}가 들어가려고 함!`);
			return;
		} else if (room.id) {
			// 이미 있는 방에 들어가기... 여기서 유효성을 검사한다.
			$room = ROOM[room.id];

			if (!$room) {
				if (Cluster.isMaster) {
					for (i in CHAN) CHAN[i].send({ type: "room-invalid", room: room });
				} else {
					process.send({ type: "room-invalid", room: room });
				}
				return my.sendError(430, room.id);
			}
			if (my.guest && $room.opts.noguest) return my.sendError(478);
			if (!spec) {
				if ($room.opts.spectator && !my.admin) {
					return my.send('error', { code: 465 });
				} else if ($room.gaming) {
					return my.send('error', { code: 416, target: $room.id });
				} else if (my.guest) if (!GUEST_PERMISSION.enter) {
					return my.sendError(401);
				}
			}
			if ($room.players.length >= $room.limit + (spec ? Const.MAX_OBSERVER : 0)) {
				return my.sendError(429);
			}
			if ($room.players.indexOf(my.id) != -1) {
				return my.sendError(409);
			}
			if (Cluster.isMaster) {
				my.send('preRoom', { id: $room.id, pw: room.password, channel: $room.channel });
				CHAN[$room.channel].send({ type: "room-reserve", session: sid, room: room, spec: spec, pass: pass });

				$room = undefined;
			} else {
				if (!pass && $room) {
					if ($room.kicked.indexOf(my.id) != -1) {
						return my.sendError(406);
					}
					if ($room.password != room.password && $room.password) {
						$room = undefined;
						return my.sendError(403);
					}
				}
			}
		} else if (my.guest && !GUEST_PERMISSION.enter) {
			my.sendError(401);
		} else {
			// 새 방 만들어 들어가기
			if (my.guest) {
				room.title = getGuestRoomTitle(room.title);
				room.opts.noguest = false;
			}
			/*
				1. 마스터가 ID와 채널을 클라이언트로 보낸다.
				2. 클라이언트가 그 채널 일꾼으로 접속한다.
				3. 일꾼이 만든다.
				4. 일꾼이 만들었다고 마스터에게 알린다.
				5. 마스터가 방 정보를 반영한다.
			*/
			if (Cluster.isMaster) {
				var av = getFreeChannel();

				room.id = _rid;
				room._create = true;
				my.send('preRoom', { id: _rid, channel: av });
				CHAN[av].send({ type: "room-reserve", create: true, session: sid, room: room });

				do {
					if (++_rid > 999) _rid = 100;
				} while (ROOM[_rid]);
			} else {
				if (room._id) {
					room.id = room._id;
					delete room._id;
				}
				if (my.place != 0) {
					my.sendError(409);
				}
				$room = new exports.Room(room, getFreeChannel());

				process.send({ type: "room-new", target: my.id, room: $room.getData() });
				ROOM[$room.id] = $room;
				spec = false;
			}
		}
		if ($room) {
			if (spec) $room.spectate(my, room.password);
			else $room.come(my, room.password, pass);
		}
	};
	my.leave = function (kickVote) {
		var $room = ROOM[my.place];

		if (my.subPlace) {
			my.pracRoom.go(my);
			if ($room) my.send('room', { target: my.id, room: $room.getData() });
			my.publish('user', my.getData());
			if (!kickVote) return;
		}
		if ($room) $room.go(my, kickVote);
	};
	my.setForm = function (mode) {
		var $room = ROOM[my.place];

		if (!$room) return;

		my.form = mode;
		my.ready = false;
		my.publish('user', my.getData());
	};
	my.setTeam = function (team) {
		my.team = team;
		my.publish('user', my.getData(), true);
	};
	my.kick = function (target, kickVote) {
		var $room = ROOM[my.place];
		var i, $c;
		var len = $room.players.length;

		if (target == null) { // 로봇 (이 경우 kickVote는 로봇의 식별자)
			$room.removeAI(kickVote);
			return;
		}
		for (i in $room.players) {
			if ($room.players[i].robot) len--;
		}
		if (len < 4) kickVote = { target: target, Y: 1, N: 0 };
		if (kickVote) {
			$room.kicked.push(target);
			$room.kickVote = null;
			if (DIC[target]) DIC[target].leave(kickVote);
		} else {
			$room.kickVote = { target: target, Y: 1, N: 0, list: [] };
			for (i in $room.players) {
				$c = DIC[$room.players[i]];
				if (!$c) continue;
				if ($c.id == $room.master) continue;

				$c.kickTimer = setTimeout($c.kickVote, 10000, $c, true);
			}
			my.publish('kickVote', $room.kickVote, true);
		}
	};
	my.kickVote = function (client, agree) {
		var $room = ROOM[client.place];
		var $m;

		if (!$room) return;

		$m = DIC[$room.master];
		if ($room.kickVote) {
			$room.kickVote[agree ? 'Y' : 'N']++;
			if ($room.kickVote.list.push(client.id) >= $room.players.length - 2) {
				if ($room.gaming) return;

				if ($room.kickVote.Y >= $room.kickVote.N) $m.kick($room.kickVote.target, $room.kickVote);
				else $m.publish('kickDeny', { target: $room.kickVote.target, Y: $room.kickVote.Y, N: $room.kickVote.N }, true);

				$room.kickVote = null;
			}
		}
		clearTimeout(client.kickTimer);
	};
	my.toggle = function () {
		var $room = ROOM[my.place];

		if (!$room) return;
		if ($room.master == my.id) return;
		if (my.form != "J") return;

		my.ready = !my.ready;
		my.publish('user', my.getData());
	};
	my.start = function () {
		var $room = ROOM[my.place];

		if (!$room) return;
		if ($room.master != my.id) return;
		if ($room.players.length < (my.admin ? 1 : 2)) return my.sendError(411);

		$room.ready();
	};
	my.practice = function (level) {
		var $room = ROOM[my.place];
		var ud;
		var pr;

		if (!$room) return;
		if (my.subPlace) return;
		if (my.form != "J") return;

		my.team = 0;
		my.ready = false;
		ud = my.getData();
		my.pracRoom = new exports.Room($room.getData());
		my.pracRoom.id = $room.id + 1000;
		ud.game.practice = my.pracRoom.id;
		if (pr = $room.preReady()) return my.sendError(pr);
		my.publish('user', ud);
		my.pracRoom.time /= my.pracRoom.rule.time;
		my.pracRoom.limit = 1;
		my.pracRoom.password = "";
		my.pracRoom.practice = true;
		my.pracRoom.isPractice = true;
		my.subPlace = my.pracRoom.id;
		my.pracRoom.come(my);
		my.pracRoom.start(level);
		my.pracRoom.game.hum = 1;
	};
	my.setRoom = function (room) {
		var $room = ROOM[my.place];

		if ($room) {
			if (!$room.gaming) {
				if ($room.master == my.id) {
					if (my.guest && room.title !== $room.title) room.title = getGuestRoomTitle(room.title);
					if (my.guest) room.opts.noguest = $room.opts.noguest;
					$room.set(room);
					exports.publish('room', { target: my.id, room: $room.getData(), modify: true }, room.password);
				} else {
					my.sendError(400);
				}
			}
		} else {
			my.sendError(400);
		}
	};
	my.loadEnhance = function () {
		if (my.guest) {
			my.enhance = {};
			return;
		}
		DB.users.direct("SELECT item_id, level FROM item_enhance WHERE user_id = " + PgEscape.literal(my.id), function (error, $result) {
			var enhance = {};
			var i;

			if (error || !$result) return;
			for (i = 0; i < $result.rows.length; i++) enhance[$result.rows[i].item_id] = Number($result.rows[i].level);
			if (ROOM[my.place] && ROOM[my.place].gaming) my._nextEnhance = enhance;
			else my.enhance = enhance;
		}, true);
	};
	my.applyEquipOptions = function (rw) {
		var $obj;
		var i, j, k;
		var pm = rw.playTime / 60000;

		rw._score = Math.round(rw.score);
		rw._money = Math.round(rw.money);
		rw._blog = [];
		my.checkExpire();
		for (i in my.equip) {
			$obj = SHOP[my.equip[i]];
			if (!$obj) continue;
			if (!$obj.options) continue;
			for (j in $obj.options) {
				k = $obj.options[j] * (1 + Const.ENHANCE.BONUS * ((my.enhance || {})[my.equip[i]] || 0));
				if (j == "gEXP") rw.score += rw._score * k;
				else if (j == "hEXP") rw.score += k * pm;
				else if (j == "gMNY") rw.money += rw._money * k;
				else if (j == "hMNY") rw.money += k * pm;
				else continue;
				rw._blog.push("q" + j + k);
			}
		}
		if (rw.together && my.okgCount > 0) {
			i = 0.05 * my.okgCount;
			j = 0.05 * my.okgCount;

			rw.score += rw._score * i;
			rw.money += rw._money * j;
			rw._blog.push("kgEXP" + i);
			rw._blog.push("kgMNY" + j);
		}
		rw.score = Math.round(rw.score);
		rw.money = Math.round(rw.money);
		if (my._nextEnhance) {
			my.enhance = my._nextEnhance;
			delete my._nextEnhance;
		}
	};
	my.obtain = function (k, q, flush) {
		if (my.guest) return;
		if (my.box[k]) my.box[k] += q;
		else my.box[k] = q;

		my.send('obtain', { key: k, q: q });
		if (flush) my.flush(true);
	};
	my.addFriend = function (id) {
		var fd = DIC[id];

		if (!fd) return;
		my.friends[id] = fd.profile.title || fd.profile.name;
		my.flush(false, false, true);
		my.send('friendEdit', { friends: my.friends });
	};
	my.removeFriend = function (id) {
		DB.users.findOne(['_id', id]).limit(['friends', true]).on(function ($doc) {
			if (!$doc) return;

			var f = $doc.friends;

			delete f[my.id];
			DB.users.update(['_id', id]).set(['friends', f]).on();
		});
		delete my.friends[id];
		my.flush(false, false, true);
		my.send('friendEdit', { friends: my.friends });
	};
};
exports.Room = function (room, channel) {
	var my = this;

	my.id = room.id || _rid;
	my.channel = channel;
	my.opts = {};
	my.pq = {};
	my.title = room.title;
	my.password = room.password;
	my.limit = Math.round(room.limit);
	my.mode = room.mode;
	my.rule = Const.getRule(room.mode);
	if (room.mode === 0 || room.mode === 15) {
		my.connRule = room.rule || "samsam";
	} else {
		delete my.connRule;
	}
	my.round = Math.round(room.round);
	my.time = room.time * my.rule.time;
	my.db = my.rule.lang === "ko" && ["g", "p", "u"].indexOf(room.db) !== -1 ? room.db : "p";
	my.getWordTable = function (lang) {
		lang = lang || my.rule.lang;
		var db = my.rule.rule === "Classic" ? my.db : "p";
		return DB.kkutu[lang === "ko" ? lang + "_" + db : lang];
	};
	my.getWordTableName = function (lang) {
		lang = lang || my.rule.lang;
		return "kkutu_" + (lang === "ko" ? lang + "_" + (my.rule.rule === "Classic" ? my.db : "p") : lang);
	};
	my.opts = {
		manner: room.opts.manner,
		extend: room.opts.injeong,
		mission: room.opts.mission,
		randommission: room.opts.randommission,
		loanword: room.opts.loanword,
		dueum: room.opts.dueum,
		randomturn: room.opts.randomturn,
		reverse: room.opts.reverse,
		injpick: room.opts.injpick || []
	};
	my.master = null;
	my.tail = [];
	my.players = [];
	my.kicked = [];
	my.kickVote = null;

	my.gaming = false;
	my.game = {};
	my.isPractice = false;

	my.getData = function () {
		var i, readies = {};
		var pls = [];
		var seq = my.game.seq ? my.game.seq.map(filterRobot) : [];
		var o;

		for (i in my.players) {
			if (o = DIC[my.players[i]]) {
				readies[my.players[i]] = {
					r: o.ready || o.game.ready,
					f: o.form || o.game.form,
					t: o.team || o.game.team
				};
			}
			pls.push(filterRobot(my.players[i]));
		}
		return {
			id: my.id,
			channel: my.channel,
			title: my.title,
			password: my.password ? true : false,
			limit: my.limit,
			mode: my.mode,
			db: my.db,
			rule: my.connRule,
			round: my.round,
			time: my.time,
			master: my.master,
			players: pls,
			readies: readies,
			gaming: my.gaming,
			game: {
				round: my.game.round,
				turn: my.game.turn,
				seq: seq,
				title: my.game.title,
				mission: my.game.mission
			},
			practice: my.practice ? true : false,
			opts: my.opts,
			pq: my.pq
		};
	};
	my.addAI = function (caller, reqLevel) {
		if (my.players.length >= my.limit) {
			return caller.sendError(429);
		}
		if (my.gaming) {
			return caller.send('error', { code: 416, target: my.id });
		}
		if (!my.rule.ai) {
			return caller.sendError(415);
		}
		var level = Math.round(Number(reqLevel));

		if (isNaN(level) || level < 0 || level > 5) level = caller.admin ? 5 : 2;

		my.players.push(new exports.Robot(null, my.id, level));
		my.export();
	};
	my.setAI = function (target, level, team) {
		var i;

		for (i in my.players) {
			if (!my.players[i]) continue;
			if (!my.players[i].robot) continue;
			if (my.players[i].id == target) {
				my.players[i].setLevel(level);
				my.players[i].setTeam(team);
				my.export();
				return true;
			}
		}
		return false;
	};
	my.removeAI = function (target, noEx) {
		var i, j;

		for (i in my.players) {
			if (!my.players[i]) continue;
			if (!my.players[i].robot) continue;
			if (!target || my.players[i].id == target) {
				if (my.gaming) {
					j = my.game.seq.indexOf(my.players[i]);
					if (j != -1) my.game.seq.splice(j, 1);
				}
				my.players.splice(i, 1);
				if (!noEx) my.export();
				return true;
			}
		}
		return false;
	};
	my.come = function (client) {
		if (!my.practice) client.place = my.id;

		if (my.players.push(client.id) == 1) {
			my.master = client.id;
		}
		if (Cluster.isWorker) {
			client.ready = false;
			client.team = 0;
			client.cameWhenGaming = false;
			client.form = "J";

			if (!my.practice) process.send({ type: "room-come", target: client.id, id: my.id });
			my.export(client.id);
		}
	};
	my.spectate = function (client, password) {
		if (!my.practice) client.place = my.id;
		var len = my.players.push(client.id);

		if (Cluster.isWorker) {
			client.ready = false;
			client.team = 0;
			client.cameWhenGaming = true;
			client.form = (len > my.limit) ? "O" : "S";

			process.send({ type: "room-spectate", target: client.id, id: my.id, pw: password });
			my.export(client.id, false, true);
		}
	};
	my.go = function (client, kickVote) {
		var x = my.players.indexOf(client.id);
		var me;

		if (x == -1) {
			client.place = 0;
			if (my.players.length < 1) delete ROOM[my.id];
			return client.sendError(409);
		}

		if (my.gaming && !client.admin && !my.practice && !my.isPractice && my.game.seq && my.game.seq.indexOf(client.id) != -1) {
			var hasRobots = false;
			var hasHuman = false;
			for (var i in my.players) {
				if (my.players[i] && my.players[i].robot) {
					hasRobots = true;
				}
				if (my.players[i] && !my.players[i].robot) {
					hasHuman = true;
				}
			}
			if (hasHuman && !hasRobots) {
				if (!PENALTY[client.id]) {
					PENALTY[client.id] = { count: 0, until: 0 };
				}
				PENALTY[client.id].count++;
				var banTime = PENALTY[client.id].count * 60 * 1000;
				PENALTY[client.id].until = Date.now() + banTime;
			}
		}

		my.players.splice(x, 1);
		if (my.gaming && my.game.seq.length <= 2 && my.game.seq.indexOf(client.id) != -1) {
			my.game.playerQuit = { score: client.game.score || 0 };
		}
		client.game = {};
		if (client.id == my.master) {
			while (my.removeAI(false, true));
			my.master = my.players[0];
		}
		if (DIC[my.master]) {
			DIC[my.master].ready = false;
			if (my.gaming) {
				x = my.game.seq.indexOf(client.id);
				if (x != -1) {
					if (my.game.seq.length <= 2) {
						my.game.playerQuit = true;
						my.game.seq.splice(x, 1);
						my.roundEnd();
					} else {
						me = my.game.turn == x;
						if (me && my.rule.ewq) {
							clearTimeout(my.game._rrt);
							my.game.loading = false;
							if (Cluster.isWorker) my.turnEnd();
						}
						my.game.seq.splice(x, 1);
						if (my.game.turn > x) {
							my.game.turn--;
							if (my.game.turn < 0) my.game.turn = my.game.seq.length - 1;
						}
						if (my.game.turn >= my.game.seq.length) my.game.turn = 0;
					}
				}
			}
		} else {
			if (my.gaming) {
				my.interrupt();
				my.game.late = true;
				my.gaming = false;
				my.game = {};
			}
			delete ROOM[my.id];
		}
		if (my.practice) {
			clearTimeout(my.game.turnTimer);
			client.subPlace = 0;
		} else client.place = 0;

		if (Cluster.isWorker) {
			if (!my.practice) {
				client.socket.close();
				process.send({ type: "room-go", target: client.id, id: my.id, removed: !ROOM.hasOwnProperty(my.id) });
			}
			my.export(client.id, kickVote);
		}
	};
	my.set = function (room) {
		var i, k, ijc, ij;

		my.title = room.title;
		my.password = room.password;
		my.limit = Math.max(Math.min(8, my.players.length), Math.round(room.limit));
		my.mode = room.mode;
		my.rule = Const.getRule(room.mode);
		if (room.mode === 0 || room.mode === 15) {
			my.connRule = room.rule || "samsam";
		} else {
			delete my.connRule;
		}
		my.db = my.rule.lang === "ko" && ["g", "p", "u"].indexOf(room.db) !== -1 ? room.db : "p";
		my.round = Math.round(room.round);
		my.time = room.time * my.rule.time;
		my.pq = room.pq;
		if (room.opts && my.opts) {
			for (i in Const.OPTIONS) {
				k = Const.OPTIONS[i].name.toLowerCase();
				my.opts[k] = room.opts[k] && my.rule.opts.includes(i);
			}
			if (my.opts.unknownword) {
				my.opts.manner = false;
				my.opts.gentle = false;
				my.opts.safe = false;
				my.opts.injeong = false;
				my.opts.loanword = false;
				my.opts.strict = false;
			} else {
				if (my.opts.safe) {
					my.opts.manner = false;
					my.opts.gentle = false;
				} else if (my.opts.manner) {
					my.opts.gentle = false;
				} else if (my.opts.gentle) {
					my.opts.manner = false;
				}
			}
			if (my.opts.randomturn) {
				my.opts.reverse = false;
			} else if (my.opts.reverse) {
				my.opts.randomturn = false;
			}
			if (!my.opts.mission) {
				my.opts.randommission = false;
			}
			if (!my.opts.free && !my.opts.unknownword) {
				my.opts.boom = false;
			}
			if (ijc = my.rule.opts.includes("ijp")) {
				ij = Const[`${my.rule.lang.toUpperCase()}_IJP`];
				my.opts.injpick = (room.opts.injpick || []).filter(function (item) { return ij.includes(item); });
			} else my.opts.injpick = [];
			if (my.rule.opts.includes("sqj")) {
				my.opts.speedquizpick = room.opts.speedquizpick || [];
			} else my.opts.speedquizpick = [];
			my.opts.pospick = [];
			if (my.rule.lang == "ko" && my.rule.rule == "Classic" && !my.opts.strict && !my.opts.unknownword) {
				ij = Array.isArray(room.opts.pospick) ? room.opts.pospick : [];
				my.opts.pospick = Object.keys(Const.KO_POS).filter(function (item) { return ij.includes(item); });
				if (!my.opts.pospick.length) my.opts.pospick = Const.KO_POS_DEFAULT.slice();
			}
		}
		if (!my.rule.ai) {
			while (my.removeAI(false, true));
		}
		for (i in my.players) {
			if (DIC[my.players[i]]) DIC[my.players[i]].ready = false;
		}
	};
	my.preReady = function (teams) {
		var i, j, t = 0, l = 0;
		var avTeam = [];

		// 팀 검사
		if (teams) {
			if (teams[0].length) {
				if (teams[1].length > 1 || teams[2].length > 1 || teams[3].length > 1 || teams[4].length > 1) return 418;
			} else {
				for (i = 1; i < 5; i++) {
					if (j = teams[i].length) {
						if (t) {
							if (t != j) return 418;
						} else t = j;
						l++;
						avTeam.push(i);
					}
				}
				if (l < 2) return 418;
				my._avTeam = shuffle(avTeam);
			}
		}
		// 인정픽 검사
		if (!my.rule) return 400;
		if (my.rule.opts.includes("ijp")) {
			if (!my.opts.injpick) return 400;
			if (!my.opts.injpick.length) return 413;
			if (!my.opts.injpick.every(function (item) {
				return !Const.IJP_EXCEPT.includes(item);
			})) return 414;
		}
		if (my.rule.opts.includes("sqj")) {
			if (!my.opts.speedquizpick) return 400;
			if (!my.opts.speedquizpick.length) return 413;
		}
		return false;
	};
	my.ready = function () {
		var i, all = true;
		var len = 0;
		var hum = 0;
		var teams = [[], [], [], [], []];

		for (i in my.players) {
			if (my.players[i].robot) {
				len++;
				teams[my.players[i].game.team].push(my.players[i]);
				continue;
			}
			if (!DIC[my.players[i]]) continue;
			if (DIC[my.players[i]].form == "S") continue;

			len++;
			hum++;
			teams[DIC[my.players[i]].team].push(my.players[i]);

			if (my.players[i] == my.master) continue;
			if (!DIC[my.players[i]].ready) {
				all = false;
				break;
			}
		}
		if (hum < 1 && !DIC[my.master].admin) return DIC[my.master].sendError(460);
		if (len < (DIC[my.master].admin ? 1 : 2)) return DIC[my.master].sendError(411);
		if (i = my.preReady(teams)) return DIC[my.master].sendError(i);
		if (all) {
			for (i in my.players) {
				var $client = DIC[my.players[i]];
				if ($client && $client.subPlace) {
					$client.pracRoom.go($client);
					$client.subPlace = 0;
				}
			}
			my._teams = teams;
			my.start();
		} else DIC[my.master].sendError(412);
	};
	my.start = function (pracLevel) {
		var i, j, o, hum = 0;
		var now = (new Date()).getTime();

		my.gaming = true;
		my.game.late = true;
		my.game.round = 0;
		my.game.turn = 0;
		my.game.seq = [];
		my.game.robots = [];
		delete my.game.wordLength;
		if (my.practice) {
			my.game.robots.push(o = new exports.Robot(my.master, my.id, pracLevel));
			my.game.seq.push(o, my.master);
		} else {
			for (i in my.players) {
				if (my.players[i].robot) {
					my.game.robots.push(my.players[i]);
				} else {
					if (!(o = DIC[my.players[i]])) continue;
					if (o.form != "J") continue;
					hum++;
				}
				if (my.players[i]) my.game.seq.push(my.players[i]);
			}
			if (my._avTeam) {
				o = my.game.seq.length;
				j = my._avTeam.length;
				my.game.seq = [];
				for (i = 0; i < o; i++) {
					var v = my._teams[my._avTeam[i % j]].shift();

					if (!v) continue;
					my.game.seq[i] = v;
				}
			} else {
				my.game.seq = shuffle(my.game.seq);
			}
		}
		my.game.mission = null;
		for (i in my.game.seq) {
			o = DIC[my.game.seq[i]] || my.game.seq[i];
			if (!o) continue;
			if (!o.game) continue;

			o.playAt = now;
			o.ready = false;
			o.game.score = 0;
			o.game.bonus = 0;
			o.game.item = [/*0, 0, 0, 0, 0, 0*/];
			o.game.wpc = [];
		}
		my.game.hum = hum;
		if (my.opts.reverse && my.game.seq.length > 0) {
			my.game.turn = my.game.seq.length - 1;
		}
		my.getTitle().then(function (title) {
			my.game.title = title;
			my.export();
			setTimeout(my.roundReady, 2000);
		});
		my.byMaster('starting', { target: my.id }, true);
		delete my._avTeam;
		delete my._teams;
	};
	my.roundReady = function () {
		var R;

		if (!my.gaming) return;

		R = my.route("roundReady");
		if (my.gaming && !my.practice) my.export();
		return R;
	};
	my.interrupt = function () {
		clearTimeout(my.game._rrt);
		clearTimeout(my.game.turnTimer);
		clearTimeout(my.game.hintTimer);
		clearTimeout(my.game.hintTimer2);
		clearTimeout(my.game.qTimer);
	};
	my.roundEnd = function (data) {
		var i, o, rw;
		var res = [];
		var users = {};
		var rl;
		var pv = -1;
		var suv = [];
		var teams = [null, [], [], [], []];
		var sumScore = 0;
		var now = (new Date()).getTime();
		var hasRobot = my.game.seq.some(function (player) { return player.robot; });
		var playerQuit = my.game.playerQuit;

		my.interrupt();
		for (i in my.players) {
			o = DIC[my.players[i]];
			if (!o) continue;
			if (o.cameWhenGaming) {
				o.cameWhenGaming = false;
				if (o.form == "O") {
					o.sendError(428);
					o.leave();
					continue;
				}
				o.setForm("J");
			}
		}
		for (i in my.game.seq) {
			o = DIC[my.game.seq[i]] || my.game.seq[i];
			if (!o) continue;
			if (o.robot) {
				if (o.game.team) teams[o.game.team].push(o.game.score);
			} else if (o.team) teams[o.team].push(o.game.score);
		}
		for (i = 1; i < 5; i++) if (o = teams[i].length) teams[i] = [o, teams[i].reduce(function (p, item) { return p + item; }, 0)];
		for (i in my.game.seq) {
			o = DIC[my.game.seq[i]];
			if (!o) continue;
			sumScore += o.game.score;
			res.push({ id: o.id, score: o.team ? teams[o.team][1] : o.game.score, dim: o.team ? teams[o.team][0] : 1 });
		}
		if (playerQuit) sumScore += playerQuit.score;
		res.sort(function (a, b) { return b.score - a.score; });
		rl = res.length + (playerQuit ? 1 : 0);

		for (i in res) {
			o = DIC[res[i].id];
			if (pv == res[i].score) {
				res[i].rank = res[Number(i) - 1].rank;
			} else {
				res[i].rank = Number(i);
			}
			if (playerQuit && playerQuit.score > res[i].score) res[i].rank++;
			pv = res[i].score;
			rw = getRewards(my.mode, o.game.score / res[i].dim, o.game.bonus, res[i].rank, rl, sumScore);
			rw.playTime = now - o.playAt;
			o.applyEquipOptions(rw); // 착용 아이템 보너스 적용
			if (my.opts.unknownword || my.opts.free) {
				rw.score = 0;
				rw.money = 0;
			}
			if (hasRobot && res.length === 1) rw.score = Math.round(rw.score * ROBOT_EXP_REWARD_MULTIPLIER);
			if (rw.together) {
				if (o.game.wpc) o.game.wpc.forEach(function (item) { o.obtain("$WPC" + item, 1); }); // 글자 조각 획득 처리
				o.onOKG(rw.playTime);
			}
			res[i].reward = rw;
			o.data.score += rw.score || 0;
			o.money += rw.money || 0;
			o.data.record[Const.GAME_TYPE[my.mode]][3] += rw.playTime;
			if (!my.opts.unknownword) {
				o.data.record[Const.GAME_TYPE[my.mode]][2] += rw.score || 0;
				if (!my.practice && rw.together) {
					o.data.record[Const.GAME_TYPE[my.mode]][0]++;
					if (res[i].rank == 0) o.data.record[Const.GAME_TYPE[my.mode]][1]++;
				}
			}
			users[o.id] = o.getData();

			suv.push(o.flush(true));
		}
		Lizard.all(suv).then(function (uds) {
			var o = {};

			suv = [];
			for (i in uds) {
				o[uds[i].id] = { prev: uds[i].prev };
				suv.push(DB.ranking.getSurround(uds[i].id));
			}
			Lizard.all(suv).then(function (ranks) {
				var i, j;

				for (i in ranks) {
					if (!o[ranks[i].target]) continue;

					o[ranks[i].target].list = ranks[i].data;
				}
				my.byMaster('roundEnd', { result: res, users: users, ranks: o, data: data }, true);
			});
		});
		my.gaming = false;
		my.export();
		delete my.game.seq;
		delete my.game.wordLength;
		delete my.game.dic;
	};
	my.byMaster = function (type, data, nob) {
		if (DIC[my.master]) DIC[my.master].publish(type, data, nob);
	};
	my.export = function (target, kickVote, spec) {
		var obj = { room: my.getData() };
		var i, o;

		if (!my.rule) return;
		if (target) obj.target = target;
		if (kickVote) obj.kickVote = kickVote;
		if (spec && my.gaming) {
			if (my.rule.rule == "Classic") {
				if (my.game.chain) obj.chain = my.game.chain.length;
			} else if (my.rule.rule == "Jaqwi") {
				obj.theme = my.game.theme;
				obj.conso = my.game.conso;
			} else if (my.rule.rule == "Crossword") {
				obj.prisoners = my.game.prisoners;
				obj.boards = my.game.boards;
				obj.means = my.game.means;
			}
			obj.spec = {};
			for (i in my.game.seq) {
				if (o = DIC[my.game.seq[i]]) obj.spec[o.id] = o.game.score;
			}
		}
		if (my.practice) {
			if (DIC[my.master || target]) DIC[my.master || target].send('room', obj);
		} else {
			exports.publish('room', obj, my.password);
		}
	};
	my.turnStart = function (force) {
		if (!my.gaming) return;

		return my.route("turnStart", force);
	};
	my.readyRobot = function (robot) {
		if (!my.gaming) return;

		return my.route("readyRobot", robot);
	};
	my.turnRobot = function (robot, text, data) {
		if (!my.gaming) return false;
		return my.submit(robot, text, data);
	};
	my.turnNext = function (force) {
		if (!my.gaming) return;
		if (!my.game.seq) return;

		let $room = ROOM[my.place];
		if (my.opts.randomturn) {
			my.game.turn = (my.game.turn + Math.floor(Math.random() * (my.game.seq.length - 2 + 1)) + 1) % my.game.seq.length;
		}
		else if (my.opts.reverse) {
			my.game.turn = (my.game.turn - 1 + my.game.seq.length) % my.game.seq.length;
		}
		else {
			my.game.turn = (my.game.turn + 1) % my.game.seq.length;
		}
		my.turnStart(force);
	};
	my.turnEnd = function () {
		return my.route("turnEnd");
	};
	my.submit = function (client, text, data) {
		if (my.game.loading) return;

		return my.route("submit", client, text, data);
	};
	my.getScore = function (text, delay, ignoreMission) {
		return my.routeSync("getScore", text, delay, ignoreMission);
	};
	my.getTurnSpeed = function (rt) {
		if (rt < 5000) return 10;
		else if (rt < 11000) return 9;
		else if (rt < 18000) return 8;
		else if (rt < 26000) return 7;
		else if (rt < 35000) return 6;
		else if (rt < 45000) return 5;
		else if (rt < 56000) return 4;
		else if (rt < 68000) return 3;
		else if (rt < 81000) return 2;
		else if (rt < 95000) return 1;
		else return 0;
	};
	my.getTitle = function () {
		return my.route("getTitle");
	};
	/*my.route = function(func, ...args){
		var cf;
		
		if(!(cf = my.checkRoute(func))) return;
		return Slave.run(my, func, args);
	};*/
	my.route = my.routeSync = function (func, ...args) {
		var cf;

		if (!(cf = my.checkRoute(func))) return;
		return cf.apply(my, args);
	};
	my.checkRoute = function (func) {
		var c;

		if (!my.rule) return JLog.warn("알 수 없는 모드: " + my.mode), false;
		if (!(c = Rule[my.rule.rule])) return JLog.warn("알 수 없는 규칙: " + my.rule.rule), false;
		if (!c[func]) return JLog.warn("알 수 없는 함수: " + func), false;
		return c[func];
	};
	my.set(room);
};
function getFreeChannel() {
	var i, list = {};

	if (Cluster.isMaster) {
		var mk = 1;

		for (i in CHAN) {
			// if(CHAN[i].isDead()) continue;
			list[i] = 0;
		}
		for (i in ROOM) {
			// if(!list.hasOwnProperty(i)) continue;
			mk = ROOM[i].channel;
			list[mk]++;
		}
		for (i in list) {
			if (list[i] < list[mk]) mk = i;
		}
		return Number(mk);
	} else {
		return channel || 0;
	}
}
exports.getCallName = function (client) {
	var name = (client.nickname || client.profile.title || client.profile.name || "").replace(/\s/g, "");

	if (client.guest || client.robot || client.fixedNick) return name;
	return name + "#" + Const.getNickCode(client.id);
};
exports.setNameKeys = function (DNAME, client) {
	var plain = (client.nickname || client.profile.title || client.profile.name || "").replace(/\s/g, "");
	var keys = [exports.getCallName(client)];

	exports.clearNameKeys(DNAME, client);
	if (keys[0] != plain && (!DNAME[plain] || !DIC[DNAME[plain]])) keys.push(plain);
	keys.forEach(function (key) {
		DNAME[key] = client.id;
	});
	client._nameKeys = keys;
};
exports.clearNameKeys = function (DNAME, client) {
	(client._nameKeys || []).forEach(function (key) {
		if (DNAME[key] == client.id) delete DNAME[key];
	});
	client._nameKeys = [];
};
function getGuestName(sid) {
	var i, len = sid.length, res = 0;

	for (i = 0; i < len; i++) {
		res += sid.charCodeAt(i) * (i + 1);
	}
	return "GUEST" + (1000 + (res % 9000));
}
function getGuestRoomTitle(title) {
	return Const.GUEST_ROOM_TITLES.includes(title) ? title : Const.GUEST_ROOM_TITLES[0];
}
function shuffle(arr) {
	var i, r = [];

	for (i in arr) r.push(arr[i]);
	r.sort(function (a, b) { return Math.random() - 0.5; });

	return r;
}
function getRewards(mode, score, bonus, rank, all, ss) {
	var rw = { score: 0, money: 0 };
	var sr = score / ss;

	// all은 1~8
	// rank는 0~7
	switch (Const.GAME_TYPE[mode]) {
		case "KKT": // 쿵쿵따
			rw.score += score * 1.4;
			break;
		case "KSH": // 끝말잇기
			rw.score += score * 0.5;
			break;
		case "CSQ": // 자음퀴즈
			rw.score += score * 0.4;
			break;
		case 'KCW': // 십자말풀이
			rw.score += score * 1.0;
			break;
		case 'KTY': // 타자 대결
			rw.score += score * 0.3;
			break;
		case 'KAP': // 앞말잇기
			rw.score += score * 0.8;
			break;
		case 'HUN': // 훈민정음
			rw.score += score * 0.5;
			break;
		case 'KDA': // 단어 대결
			rw.score += score * 0.5;
			break;
		case 'KSS': // 솎솎
			rw.score += score * 0.5;
			break;
		case 'KMH': // 가운뎃말잇기
			rw.score += score * 0.6;
			break;
		case 'KKK': // 끄투
			rw.score += score * 1.8;
			break;
		case 'MOQ': // 모음퀴즈
			rw.score += score * 0.5;
			break;
		case 'ALL': // 전체
			rw.score += score * 0.05;
			break;
		case 'KTT': // 주제 타자 대결
			rw.score += score * 0.3;
			break;
		case 'KRH': // 랜덤잇기
			rw.score += score * 0.5;
			break;
		case 'KAT': // 앞말 쿵쿵따
			rw.score += score * 1.6;
			break;
		case 'KSQ': // 스피드퀴즈
			rw.score += score * 0.4;
			break;
		case 'KPQ': // 그림퀴즈
			rw.score += score * 0.7;
			break;
		case 'SCR': // 단어맞추기
			rw.score += score * 0.6;
			break;
		case 'KWS': // 워드스택
			rw.score += score * 0.2;
			break;
		case 'KCB': // 잇기 대결
			rw.score += score * 0.2;
			break;
		case 'KMQ': // 수학퀴즈
			rw.score += score * 0.4;
			break;
		default:
			break;
	}
	rw.score = rw.score
		* (0.77 + 0.05 * (all - rank) * (all - rank)) // 순위
		* 1.25 / (1 + 1.25 * sr * sr) // 점차비(양학했을 수록 ↓)
		;
	rw.money = 1 + rw.score * 0.01;
	if (all < 2) {
		rw.score = rw.score * 0.05;
		rw.money = rw.money * 0.05;
	} else {
		rw.together = true;
	}
	rw.score += bonus;
	rw.score = rw.score * 3 || 0;
	rw.money = rw.money * 3 || 0;

	// applyEquipOptions에서 반올림한다.
	return rw;
}
function filterRobot(item) {
	if (!item) return {};
	return (item.robot && item.getData) ? item.getData() : item;
}
