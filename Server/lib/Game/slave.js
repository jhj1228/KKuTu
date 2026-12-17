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

var WebSocket = require('ws');
var File = require('fs');
var Const = require("../const");
var https = require('https');
var Secure = require('../sub/secure');
var Server;
var HTTPS_Server

if (Const.IS_SECURED) {
	const options = Secure();
	HTTPS_Server = https.createServer(options)
		.listen(global.test ? (Const.TEST_PORT + 416) : process.env['KKUTU_PORT']);
	Server = new WebSocket.Server({ server: HTTPS_Server });
} else {
	Server = new WebSocket.Server({
		port: global.test ? (Const.TEST_PORT + 416) : process.env['KKUTU_PORT'],
		perMessageDeflate: false
	});
}
var Master = require('./master');
var KKuTu = require('./kkutu');
var Lizard = require('../sub/lizard');
var MainDB = require('../Web/db');
var JLog = require('../sub/jjlog');
var GLOBAL = require('../sub/global.json');

var DIC = {};
var DNAME = {};
var ROOM = {};
var RESERVED = {};

const CHAN = process.env['CHANNEL'];
const DEVELOP = Master.DEVELOP;
const GUEST_PERMISSION = Master.GUEST_PERMISSION;
const ENABLE_ROUND_TIME = Master.ENABLE_ROUND_TIME;
const ENABLE_FORM = Master.ENABLE_FORM;
const MODE_LENGTH = Master.MODE_LENGTH;
const PQ_PATH_MAX = 64;
const PQ_POINT_BURST = 1200;
const PQ_POINT_PER_SECOND = 600;

function isValidPictureQuizPosition(pos) {
	if (!pos) return false;
	return typeof pos.X == 'number' && typeof pos.Y == 'number' && isFinite(pos.X) && isFinite(pos.Y);
}

function canRelayPictureQuizEvent(client, msg) {
	var state = client._pictureQuizRelay || (client._pictureQuizRelay = {
		drawing: false,
		budget: PQ_POINT_BURST,
		budgetAt: Date.now()
	});

	switch (msg.eventtype) {
		case 'mousedown':
			if (!isValidPictureQuizPosition(msg.pos)) return false;
			state.drawing = true;
			return true;
		case 'mousemove':
			if (!state.drawing || !Array.isArray(msg.path)) return false;
			if (!msg.path.length || msg.path.length > PQ_PATH_MAX) return false;
			if (!msg.path.every(isValidPictureQuizPosition)) return false;

			var now = Date.now();

			state.budget = Math.min(PQ_POINT_BURST, state.budget + (now - state.budgetAt) * 0.001 * PQ_POINT_PER_SECOND);
			state.budgetAt = now;
			if (state.budget < msg.path.length) return false;
			state.budget -= msg.path.length;
			msg.path = msg.path.map(function (pos) { return { X: pos.X, Y: pos.Y }; });
			return true;
		case 'mouseup':
			if (!state.drawing) return false;
			state.drawing = false;
			return true;
		case 'setColor':
			return typeof msg.color == "string" && /^(#[0-9a-fA-F]{6}|[a-z]{1,24})$/.test(msg.color);
		case 'clearall':
		case 'undo':
		case 'setWidth':
			return true;
		default:
			return false;
	}
}

function broadcastPictureQuiz(place, data, excludeId) {
	var id;

	for (id in DIC) {
		if (id == excludeId) continue;
		if (DIC[id].place == place) DIC[id].send('drawCanvas', data);
	}
}

function isRoomAlive(room) {
	return room.players.some(function (id) {
		return typeof id != 'object' && DIC[id] && DIC[id].place == room.id;
	});
}

setInterval(function () {
	var id, room, ids = [];

	for (id in ROOM) {
		room = ROOM[id];
		if (room.practice) continue;
		if (isRoomAlive(room)) {
			delete room._ghost;
		} else if (!room._ghost) {
			room._ghost = true;
		} else {
			room.interrupt();
			room.gaming = false;
			room.game = {};
			delete ROOM[id];
			JLog.warn(`유령 방 ${id} 정리`);
			continue;
		}
		ids.push(id);
	}
	process.send({ type: "room-alive", channel: CHAN, ids: ids });
}, 30000);

JLog.info(`<< 끄투 서버:${Server.options.port} >>`);

process.on('uncaughtException', function (err) {
	var text = `:${process.env['KKUTU_PORT']} [${new Date().toLocaleString()}] ERROR: ${err.toString()}\n${err.stack}`;

	for (var i in DIC) {
		DIC[i].send('dying');
	}
	File.appendFile("../KKUTU_ERROR.log", text, function (res) {
		JLog.error(`오류 발생! 이 작업자는 10초 후 종료됩니다.`);
		console.log(text);
	});
	setTimeout(function () {
		process.exit();
	}, 10000);
});
process.on('message', function (msg) {
	switch (msg.type) {
		case "invite-error":
			if (!DIC[msg.target]) break;
			DIC[msg.target].sendError(msg.code);
			break;
		case "room-reserve": if (RESERVED[msg.session]) {
			// 이미 입장 요청을 했는데 또 하는 경우
			break;
		} else RESERVED[msg.session] = {
			profile: msg.profile,
			room: msg.room,
			spec: msg.spec,
			pass: msg.pass,
			_expiration: setTimeout(function (tg, create) {
				process.send({ type: "room-expired", id: msg.room.id, create: create });
				delete RESERVED[tg];
			}, 10000, msg.session, msg.create)
		};
			break;
		case "room-invalid":
			delete ROOM[msg.room.id];
			break;
		case "room-close":
			var room = ROOM[msg.id];
			if (!room) break;

			room.players.slice().forEach(function (playerId) {
				if (DIC[playerId]) {
					DIC[playerId].sendError(466);
					DIC[playerId].leave();
				}
			});
			break;
		case "shop-remove":
			if (typeof msg.id == 'string' && msg.id) KKuTu.removeShopItem(msg.id);
			break;
		case "room-title":
			var room = ROOM[msg.id];
			if (!room) break;

			room.title = msg.title;
			room.export();
			break;
		default:
			JLog.warn(`처리되지 않은 IPC 메시지 유형: ${msg.type}`);
	}
});
MainDB.ready = function () {
	JLog.success("DB가 준비되었습니다.");
	KKuTu.init(MainDB, DIC, ROOM, GUEST_PERMISSION);
};
Server.on('connection', function (socket, info) {
	var chunk = info.url.slice(1).split('&');
	var key = chunk[0];
	var reserve = RESERVED[key] || {}, room;
	var $c;

	socket.on('error', function (err) {
		JLog.warn("ws #" + key + "에서 오류 발생: " + err.toString());
	});
	if (CHAN != Number(chunk[1])) {
		JLog.warn(`잘못된 채널 값 ${chunk[1]} @${CHAN}`);
		socket.close();
		return;
	}
	if (room = reserve.room) {
		if (room._create) {
			room._id = room.id;
			delete room.id;
		}
		clearTimeout(reserve._expiration);
		delete reserve._expiration;
		delete RESERVED[key];
	} else {
		JLog.warn(`예약되지 않음: ${key} @${CHAN}`);
		socket.close();
		return;
	}
	MainDB.session.findOne(['_id', key]).limit(['profile', true]).on(function ($body) {
		$c = new KKuTu.Client(socket, $body ? $body.profile : null, key);
		$c.admin = GLOBAL.ADMIN.indexOf($c.id) != -1;

		/* Enhanced User Block System [S] */
		$c.remoteAddress = GLOBAL.USER_BLOCK_OPTIONS.USE_X_FORWARDED_FOR ? info.connection.remoteAddress : (info.headers['x-forwarded-for'] || info.connection.remoteAddress);
		if (GLOBAL.USER_BLOCK_OPTIONS.USE_MODULE && ((GLOBAL.USER_BLOCK_OPTIONS.BLOCK_IP_ONLY_FOR_GUEST && $c.guest) || !GLOBAL.USER_BLOCK_OPTIONS.BLOCK_IP_ONLY_FOR_GUEST)) {
			MainDB.ip_block.findOne(['_id', $c.remoteAddress]).on(function ($body) {
				if ($body.reasonBlocked) {
					$c.socket.send(JSON.stringify({
						type: 'error',
						code: 446,
						reasonBlocked: !$body.reasonBlocked ? GLOBAL.USER_BLOCK_OPTIONS.DEFAULT_BLOCKED_TEXT : $body.reasonBlocked,
						ipBlockedUntil: !$body.ipBlockedUntil ? GLOBAL.USER_BLOCK_OPTIONS.BLOCKED_FOREVER : $body.ipBlockedUntil
					}));
					$c.socket.close();
					return;
				}
			});
		}
		/* Enhanced User Block System [E] */
		if (DIC[$c.id]) {
			DIC[$c.id].send('error', { code: 408 });
			DIC[$c.id].socket.close();
		}
		if (DEVELOP && !Const.TESTER.includes($c.id)) {
			$c.send('error', { code: 500 });
			$c.socket.close();
			return;
		}
		$c.refresh().then(function (ref) {
			if (ref.result == 200) {
				DIC[$c.id] = $c;
				KKuTu.setNameKeys(DNAME, $c);

				$c.enter(room, reserve.spec, reserve.pass);
				if ($c.place == room.id) {
					$c.publish('connRoom', { user: $c.getData() });
				} else { // 입장 실패
					$c.socket.close();
				}
				JLog.info(`채널 @${CHAN} 새 사용자 #${$c.id}`);
			} else {
				$c.send('error', {
					code: ref.result, message: ref.black
				});
				$c._error = ref.result;
				$c.socket.close();
			}
		});
	});
});
Server.on('error', function (err) {
	JLog.warn("ws에서 오류 발생: " + err.toString());
});
KKuTu.onClientMessage = function ($c, msg) {
	var stable = true;
	var temp;
	var now = (new Date()).getTime();

	if (!msg) return;

	switch (msg.type) {
		case 'yell':
			if (!msg.value) return;
			if (!$c.admin) return;

			$c.publish('yell', { value: msg.value });
			break;
		case 'refresh':
			$c.refresh();
			break;
		case 'talk':
			if (!msg.value) return;
			if (typeof msg.value != 'string') return;
			if (msg.whisper && typeof msg.whisper != 'string') return;
			if (!GUEST_PERMISSION.talk) if ($c.guest) {
				$c.send('error', { code: 401 });
				return;
			}
			msg.value = msg.value.substr(0, 400);
			if (!msg.relay && !msg.whisper) {
				if ($c.subPlace) temp = $c.pracRoom;
				else temp = ROOM[$c.place];
				if (temp && temp.gaming && temp.rule && temp.rule.rule == "PictureQuiz" && temp.game && temp.game.turning) {
					var surrenderText = msg.value.trim().toLowerCase();
					if (surrenderText == "gg" || surrenderText == "ㅈㅈ") {
						temp.submit($c, msg.value, msg.data);
						return;
					}
				}
			}
			if (msg.relay) {
				if ($c.subPlace) temp = $c.pracRoom;
				else if (!(temp = ROOM[$c.place])) return;
				if (!temp.gaming) return;
				if (temp.game.late || temp.game.loading) {
					$c.chat(msg.value);
				} else {
					temp.submit($c, msg.value, msg.data);
				}
			} else {
				if ($c.admin) {
					if (msg.value.charAt() == "#") {
						process.send({ type: "admin", id: $c.id, value: msg.value });
						break;
					}
				}
				if (msg.whisper) {
					process.send({ type: "tail-report", id: $c.id, chan: CHAN, place: $c.place, msg: msg });
					msg.whisper.split(',').forEach(v => {
						if (temp = DIC[DNAME[v]]) {
							temp.send('chat', { from: KKuTu.getCallName($c), profile: $c.profile, value: msg.value });
						} else {
							$c.sendError(424, v);
						}
					});
				} else {
					$c.chat(msg.value);
				}
			}
			break;
		case 'pictureQuiz':
			try {
				if (!(temp = ROOM[$c.place])) return;
				if (!temp.gaming || !temp.game.turning) return;
				if (temp.rule.rule != "PictureQuiz") return;
				if (temp.game.seq[temp.game.turn] != $c.id) return;
				if (["mousedown", "mousemove", "mouseup", "clearall", "undo", "setColor", "setWidth"].indexOf(msg.eventtype) == -1) return;
				if (!canRelayPictureQuizEvent($c, msg)) return;

				broadcastPictureQuiz($c.place, {
					eventtype: msg.eventtype,
					pos: msg.pos,
					path: msg.eventtype == "mousemove" ? msg.path : undefined,
					color: msg.color,
					width: msg.width
				}, $c.id);
			} catch (err) {
				JLog.warn("pictureQuiz 처리 실패: " + err.toString());
			}
			break;
		case 'enter':
		case 'setRoom':
			if (!msg.title) stable = false;
			if (!msg.limit) stable = false;
			if (!msg.round) stable = false;
			if (!msg.time) stable = false;
			if (!msg.opts) stable = false;
			if (typeof msg.title != 'string') stable = false;
			if (msg.password === undefined || msg.password === null) msg.password = "";
			if (typeof msg.password != 'string') stable = false;
			if (!msg.rule) {
				msg.rule = "samsam";
			}

			msg.code = false;
			msg.limit = Number(msg.limit);
			msg.mode = Number(msg.mode);
			msg.round = Number(msg.round);
			msg.time = Number(msg.time);
			msg.rule = String(msg.rule);

			if (isNaN(msg.limit)) stable = false;
			if (isNaN(msg.mode)) stable = false;
			if (isNaN(msg.round)) stable = false;
			if (isNaN(msg.time)) stable = false;
			if (!['sasa', 'samsam', 'sami', 'ii'].includes(msg.rule)) stable = false;

			if (stable) {
				if (msg.title.length > 20) stable = false;
				if (msg.password.length > 20) stable = false;
				if (msg.limit < ($c.admin ? 1 : 2) || msg.limit > 8) {
					msg.code = 432;
					stable = false;
				}
				if (msg.mode < 0 || msg.mode >= MODE_LENGTH) stable = false;
				var maxRound = $c.admin ? 20 : 10;
				if (msg.round < 1 || msg.round > maxRound) {
					msg.code = 433;
					stable = false;
				}
				if (ENABLE_ROUND_TIME.indexOf(msg.time) == -1) stable = false;
			}
			if (msg.type == 'enter') {
				if (msg.id || stable) $c.enter(msg, msg.spectate);
				else $c.sendError(msg.code || 431);
			} else if (msg.type == 'setRoom') {
				if (stable) $c.setRoom(msg);
				else $c.sendError(msg.code || 431);
			}
			break;
		case 'leave':
			if (!$c.place) return;

			$c.leave();
			break;
		case 'ready':
			if (!$c.place) return;
			if (!GUEST_PERMISSION.ready) if ($c.guest) return;

			$c.toggle();
			break;
		case 'start':
			if (!$c.place) return;
			if (!ROOM[$c.place]) return;
			if (ROOM[$c.place].gaming) return;
			if (!GUEST_PERMISSION.start) if ($c.guest) return;

			$c.start();
			break;
		case 'practice':
			if (!ROOM[$c.place]) return;
			if (ROOM[$c.place].gaming) return;
			if (!GUEST_PERMISSION.practice) if ($c.guest) return;
			if (isNaN(msg.level = Number(msg.level))) return;
			if (ROOM[$c.place].rule.ai) {
				if (msg.level < 0 || msg.level >= 6) return;
			} else if (msg.level != -1) return;

			$c.practice(msg.level);
			break;
		case 'invite':
			if (!ROOM[$c.place]) return;
			if (ROOM[$c.place].gaming) return;
			if (ROOM[$c.place].master != $c.id) return;
			if (!GUEST_PERMISSION.invite) if ($c.guest) return;
			if (msg.target == "AI") {
				ROOM[$c.place].addAI($c, msg.level);
			} else {
				process.send({ type: "invite", id: $c.id, place: $c.place, target: msg.target });
			}
			break;
		case 'inviteRes':
			if (!(temp = ROOM[msg.from])) return;
			if (!GUEST_PERMISSION.inviteRes) if ($c.guest) return;
			if (msg.res) {
				$c.enter({ id: msg.from }, false, true);
			} else {
				if (DIC[temp.master]) DIC[temp.master].send('inviteNo', { target: $c.id });
			}
			break;
		case 'form':
			if (!msg.mode) return;
			if (!ROOM[$c.place]) return;
			if (ENABLE_FORM.indexOf(msg.mode) == -1) return;

			$c.setForm(msg.mode);
			break;
		case 'team':
			if (!ROOM[$c.place]) return;
			if (ROOM[$c.place].gaming) return;
			if ($c.ready) return;
			if (isNaN(temp = Number(msg.value))) return;
			if (temp < 0 || temp > 4) return;

			$c.setTeam(Math.round(temp));
			break;
		case 'kick':
			if (!msg.robot) if (!(temp = DIC[msg.target])) return;
			if (!ROOM[$c.place]) return;
			if (ROOM[$c.place].gaming) return;
			if (!msg.robot) if ($c.place != temp.place) return;
			if (ROOM[$c.place].master != $c.id) return;
			if (ROOM[$c.place].kickVote) return;
			if (!GUEST_PERMISSION.kick) if ($c.guest) return;

			if (msg.robot) $c.kick(null, msg.target);
			else $c.kick(msg.target);
			break;
		case 'kickVote':
			if (!(temp = ROOM[$c.place])) return;
			if (!temp.kickVote) return;
			if ($c.id == temp.kickVote.target) return;
			if ($c.id == temp.master) return;
			if (temp.kickVote.list.indexOf($c.id) != -1) return;
			if (!GUEST_PERMISSION.kickVote) if ($c.guest) return;

			$c.kickVote($c, msg.agree);
			break;
		case 'handover':
			if (!DIC[msg.target]) return;
			if (!(temp = ROOM[$c.place])) return;
			if (temp.gaming) return;
			if ($c.place != DIC[msg.target].place) return;
			if (temp.master != $c.id) return;

			temp.master = msg.target;
			temp.export();
			break;
		case 'wp':
			if (!msg.value || typeof msg.value != 'string') return;
			if (!GUEST_PERMISSION.wp) if ($c.guest) {
				$c.send('error', { code: 401 });
				return;
			}

			msg.value = msg.value.substr(0, 200);
			msg.value = msg.value.replace(/[^a-z가-힣]/g, "");
			if (msg.value.length < 2) return;
			break;
		case 'setAI':
			if (!msg.target) return;
			if (!ROOM[$c.place]) return;
			if (ROOM[$c.place].gaming) return;
			if (ROOM[$c.place].master != $c.id) return;
			if (isNaN(msg.level = Number(msg.level))) return;
			if (msg.level < 0 || msg.level >= 6) return;
			if (isNaN(msg.team = Number(msg.team))) return;
			if (msg.team < 0 || msg.team > 4) return;

			ROOM[$c.place].setAI(msg.target, Math.round(msg.level), Math.round(msg.team));
			break;
		case 'report':
			process.send({ type: "report", id: $c.id, msg: { target: msg.target, reason: msg.reason, detail: msg.detail } });
			break;
		case 'ping':
			$c.send('pong', { t: msg.t });
			break;
		default:
			break;
	}
};
KKuTu.onClientClosed = function ($c, code) {
	if (DIC[$c.id] && DIC[$c.id] !== $c) {
		if ($c.socket) $c.socket.removeAllListeners();
		JLog.alert(`채널 @${CHAN} 이전 연결 퇴장 #${$c.id}`);
		return;
	}
	delete DIC[$c.id];
	KKuTu.clearNameKeys(DNAME, $c);
	if ($c.socket) $c.socket.removeAllListeners();
	KKuTu.publish('disconnRoom', { id: $c.id });

	JLog.alert(`채널 @${CHAN} 퇴장 #${$c.id}`);
};