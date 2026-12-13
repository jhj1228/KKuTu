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

/**
 * 볕뉘 수정사항:
 * Login 을 Passport 로 수행하기 위한 수정
 */

var WS = require("ws");
var Express = require("express");
var Exession = require("express-session");
var Parser = require("body-parser");
var DDDoS = require("dddos");
var Server = Express();
var DB = require("./db");
//볕뉘 수정 구문삭제 (28)
var JLog = require("../sub/jjlog");
var WebInit = require("../sub/webinit");
var GLOBAL = require("../sub/global.json");
var WebAuth = require("../sub/webauth");
var Secure = require('../sub/secure');
//볕뉘 수정
var passport = require('passport');
//볕뉘 수정 끝
var Const = require("../const");
var https = require('https');
var fs = require('fs');

var Language = {
	'ko_KR': require("./lang/ko_KR.json"),
};
//볕뉘 수정
var ROUTES = { major: {}, consume: {}, admin: {}, login: {}, wordsearch: {} };
//볕뉘 수정 끝
var page = WebInit.page;
var gameServers = [];

WebInit.MOBILE_AVAILABLE = [
	"portal", "main", "kkutu"
];

require("../sub/checkpub");

JLog.info("<< 끄투 웹 >>");
Server.set('views', __dirname + "/views");
Server.set('view engine', "pug");
Server.use(Express.static(__dirname + "/public"));
Server.use(Parser.urlencoded({ extended: true, limit: "5mb" }));

class PgSessionStore extends Exession.Store {
	constructor(db) {
		super();
		this.db = db;
	}

	get(sid, callback) {
		this.db.session.findOne(['_id', sid]).on(function ($ses) {
			if ($ses && $ses.profile) {
				try {
					const profile = typeof $ses.profile === 'string' ? JSON.parse($ses.profile) : $ses.profile;
					const sessionData = {
						profile: profile,
						createdAt: $ses.createdAt,
						cookie: { maxAge: 3600000 * 24 * 7 }
					};
					callback(null, sessionData);
				} catch (err) {
					callback(err);
				}
			} else {
				callback(null, null);
			}
		});
	}

	set(sid, sessionData, callback) {
		const now = Date.now();
		this.db.session.upsert(['_id', sid]).set({
			'_id': sid,
			'profile': sessionData.profile || {},
			'createdAt': now
		}).on(function () {
			if (callback) callback(null);
		});
	}

	destroy(sid, callback) {
		this.db.session.remove(['_id', sid]).on(function () {
			if (callback) callback(null);
		});
	}

	touch(sid, sessionData, callback) {
		if (callback) callback(null);
	}
}

Server.use(Exession({
	store: new PgSessionStore(DB),
	secret: 'kkutu',
	resave: false,
	saveUninitialized: true,
	cookie: {
		maxAge: 3600000 * 24 * 7 // 7일
	}
}));
//볕뉘 수정
Server.use(passport.initialize());
Server.use(passport.session());
Server.use((req, res, next) => {
	if (req.session.passport) {
		delete req.session.passport;
	}
	next();
});
Server.use((req, res, next) => {
	if (Const.IS_SECURED) {
		if (req.protocol == 'http') {
			let url = 'https://' + req.get('host') + req.path;
			res.status(302).redirect(url);
		} else {
			next();
		}
	} else {
		next();
	}
});
//볕뉘 수정 끝
/* use this if you want

DDDoS = new DDDoS({
	maxWeight: 6,
	checkInterval: 10000,
	rules: [{
		regexp: "^/(cf|dict|gwalli)",
		maxWeight: 20,
		errorData: "429 Too Many Requests"
	}, {
		regexp: ".*",
		errorData: "429 Too Many Requests"
	}]
});
DDDoS.rules[0].logFunction = DDDoS.rules[1].logFunction = function(ip, path){
	JLog.warn(`DoS from IP ${ip} on ${path}`);
};
Server.use(DDDoS.express());*/

WebInit.init(Server, true);
Object.keys(ROUTES).forEach((v) => {
	ROUTES[v] = require(`./routes/${v}`);
});
DB.ready = function () {
	// 오래된 세션 정리 (7일 이상 미사용 세션)
	setInterval(function () {
		var q = ['createdAt', { $lte: Date.now() - 3600000 * 24 * 7 }];

		DB.session.remove(q).on();
	}, 600000);
	setInterval(function () {
		gameServers.forEach(function (v) {
			if (v.socket) v.socket.send(`{"type":"seek"}`);
			else v.seek = undefined;
		});
	}, 4000);
	JLog.success("DB가 준비되었습니다.");

	["kkutu_ko", "kkutu_ko_g", "kkutu_ko_p", "kkutu_ko_u", "kkutu_en"].reduce(function (prev, table) {
		return function () {
			DB.users.direct("CREATE INDEX IF NOT EXISTS " + table + "_id_prefix ON " + table + " (_id varchar_pattern_ops)", function (prefixError) {
				if (prefixError) JLog.error(table + " 앞글자 인덱스 생성 실패: " + prefixError.toString());
				DB.users.direct("CREATE INDEX IF NOT EXISTS " + table + "_id_suffix ON " + table + " ((reverse(_id)) text_pattern_ops)", function (suffixError) {
					if (suffixError) JLog.error(table + " 끝글자 인덱스 생성 실패: " + suffixError.toString());
					DB.users.direct("ANALYZE " + table, function () {
						prev();
					}, true);
				}, true);
			}, true);
		};
	}, function () {
		JLog.success("단어 검색 인덱스가 준비되었습니다.");
	})();

	DB.users.direct("CREATE TABLE IF NOT EXISTS profile_badge (user_id character varying(64) NOT NULL PRIMARY KEY, badges text NOT NULL)", function (badgeError) {
		if (badgeError) JLog.error("프로필 배지 테이블 생성 실패: " + badgeError.toString());
	}, true);

	DB.users.direct("CREATE TABLE IF NOT EXISTS nickname_setup (user_id character varying(64) NOT NULL PRIMARY KEY, set_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP)", function (nicknameError) {
		if (nicknameError) JLog.error("닉네임 설정 테이블 생성 실패: " + nicknameError.toString());
	}, true);

	DB.users.direct("CREATE TABLE IF NOT EXISTS nickname_fixed (user_id character varying(64) NOT NULL PRIMARY KEY, nickname text NOT NULL UNIQUE, fixed_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP)", function (fixedError) {
		if (fixedError) JLog.error("고정닉 테이블 생성 실패: " + fixedError.toString());
	}, true);

	DB.users.direct("CREATE TABLE IF NOT EXISTS ranking_snapshot (snap_date date NOT NULL, user_id character varying(64) NOT NULL, rank integer NOT NULL, PRIMARY KEY (snap_date, user_id))", function (snapError) {
		if (snapError) JLog.error("랭킹 스냅샷 테이블 생성 실패: " + snapError.toString());
	}, true);

	DB.users.direct("CREATE TABLE IF NOT EXISTS item_enhance (user_id character varying(64) NOT NULL, item_id character varying(64) NOT NULL, level integer NOT NULL DEFAULT 0, PRIMARY KEY (user_id, item_id))", function (enhanceError) {
		if (enhanceError) JLog.error("아이템 강화 테이블 생성 실패: " + enhanceError.toString());
	}, true);

	DB.users.direct("CREATE TABLE IF NOT EXISTS word_request (id serial PRIMARY KEY, user_id character varying(64) NOT NULL, nickname text, word text NOT NULL, lang character varying(4) NOT NULL, db character varying(4), note text, status character varying(16) NOT NULL DEFAULT 'pending', created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP, handled_at timestamp with time zone)", function (requestError) {
		if (requestError) return JLog.error("단어 요청 테이블 생성 실패: " + requestError.toString());
		DB.users.direct("ALTER TABLE word_request ADD COLUMN IF NOT EXISTS theme character varying(16)", function (alterError) {
			if (alterError) JLog.error("단어 요청 주제 칸 추가 실패: " + alterError.toString());
		}, true);
	}, true);

	DB.users.direct("CREATE TABLE IF NOT EXISTS mailbox_rewards (user_id character varying(64) NOT NULL, reward_id character varying(64) NOT NULL, created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP, claimed_at timestamp with time zone, expired_at timestamp with time zone, PRIMARY KEY (user_id, reward_id))", function (error) {
		if (error) return JLog.error("우편함 보상 테이블 생성 실패: " + error.toString());

		DB.kkutu_shop_desc.refreshLanguage(Language);
		Server.listen(80);
		if (Const.IS_SECURED) {
			const options = Secure();
			https.createServer(options, Server).listen(443);
		}
	}, true);
};
Const.MAIN_PORTS.forEach(function (v, i) {
	var KEY = process.env['WS_KEY'];
	var protocol;
	if (Const.IS_SECURED) {
		protocol = 'wss';
	} else {
		protocol = 'ws';
	}
	gameServers[i] = new GameClient(KEY, `${protocol}://${GLOBAL.GAME_SERVER_HOST}:${v}/${KEY}`);
});
function GameClient(id, url) {
	var my = this;

	my.id = id;
	my.socket = new WS(url, { perMessageDeflate: false, rejectUnauthorized: false, headers: WebAuth.headers() });

	my.send = function (type, data) {
		if (!data) data = {};
		data.type = type;

		my.socket.send(JSON.stringify(data));
	};
	my.socket.on('open', function () {
		JLog.info(`게임 서버 #${my.id} 연결됨`);
	});
	my.socket.on('error', function (err) {
		JLog.warn(`게임 서버 #${my.id} 오류 발생: ${err.toString()}`);
	});
	my.socket.on('close', function (code) {
		JLog.error(`게임 서버 #${my.id} 종료됨: ${code}`);
		my.socket.removeAllListeners();
		delete my.socket;
	});
	my.socket.on('message', function (data) {
		var _data = data;
		var i;

		data = JSON.parse(data);

		switch (data.type) {
			case "seek":
				my.seek = data.value;
				break;
			case "narrate-friend":
				for (i in data.list) {
					gameServers[i].send('narrate-friend', { id: data.id, s: data.s, stat: data.stat, list: data.list[i] });
				}
				break;
			default:
		}
	});
}
function broadcastGameServers(type, data) {
	gameServers.forEach(function (v) {
		if (v.socket && v.socket.readyState == 1) v.send(type, Object.assign({}, data));
	});
}
for (var i of Object.values(ROUTES)) i.run(Server, WebInit.page, { broadcastGameServers: broadcastGameServers });
Server.get("/", function (req, res) {
	var server = req.query.server;

	if (!req.sessionID) {
		req.session.guestSession = true;
	}

	const sessionID = req.sessionID;

	DB.session.findOne(['_id', sessionID]).on(function ($ses) {
		if (global.isPublic) {
			onFinish($ses);
		} else {
			if ($ses) $ses.profile.sid = $ses._id;
			onFinish($ses);
		}
	});

	function onFinish($doc) {
		var id = sessionID;

		if ($doc && $doc.profile) {
			req.session.profile = $doc.profile;
			var profileId = $doc.profile.sid || $doc.profile.id;
			if (profileId) {
				id = profileId;
			}
		} else {
			delete req.session.profile;
			req.session.profile = { id: sessionID, guest: true };
			const now = Date.now();
			DB.session.upsert(['_id', sessionID]).set({
				'profile': { id: sessionID, guest: true },
				'createdAt': now
			}).on();
		}
		if (!id || typeof id !== 'string' || id.length === 0) {
			id = sessionID || 'guest_' + Date.now();
		}
		page(req, res, Const.MAIN_PORTS[server] ? "kkutu" : "portal", {
			'_page': "kkutu",
			'_id': id,
			'PORT': Const.MAIN_PORTS[server],
			'HOST': req.hostname,
			'PROTOCOL': Const.IS_SECURED ? 'wss' : 'ws',
			'TEST': req.query.test,
			'MOREMI_PART': Const.MOREMI_PART,
			'AVAIL_EQUIP': Const.AVAIL_EQUIP,
			'CATEGORIES': Const.CATEGORIES,
			'GROUPS': Const.GROUPS,
			'FIXED_NICK_COST': Const.FIXED_NICK_COST,
			'REPORT_REASONS': Const.REPORT_REASONS,
			'REPORT_DETAIL_MAX': Const.REPORT_DETAIL_MAX,
			'MODE': Const.GAME_TYPE,
			'GUEST_ROOM_TITLES': Const.GUEST_ROOM_TITLES,
			'RULE': Const.RULE,
			'OPTIONS': Const.OPTIONS,
			'NICKNAME_LIMIT': GLOBAL.NICKNAME_LIMIT,
			'KO_INJEONG': Const.KO_INJEONG,
			'EN_INJEONG': Const.EN_INJEONG,
			'KO_THEME': Const.KO_THEME,
			'EN_THEME': Const.EN_THEME,
			'IJP_EXCEPT': Const.IJP_EXCEPT,
			'SPEEDQUIZ_TOPIC': Const.SPEEDQUIZ_TOPIC,
			'ogImage': "https://legendkkutu.kr/img/kkutu/logo.png",
			'ogURL': "https://legendkkutu.kr/",
			'ogTitle': "글자로 놀자! 레전드끄투",
			'ogDescription': "레전드끄투에서 나만의 단어 실력을 뽐내보세요!"
		});
	}
});

Server.get("/servers", function (req, res) {
	var list = [];

	gameServers.forEach(function (v, i) {
		list[i] = v.seek;
	});
	res.send({ list: list, max: Const.KKUTU_MAX });
});

/* require("./serverlist").run(Server, page, function () {
	return gameServers.map(function (v) { return v.seek; });
}); */

//볕뉘 수정 구문 삭제(274~353)

Server.get("/legal/:page", function (req, res) {
	page(req, res, "legal/" + req.params.page);
});