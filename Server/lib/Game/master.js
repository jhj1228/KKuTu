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

var Cluster = require("cluster");
var File = require('fs');
var WebSocket = require('ws');
var https = require('https');
var HTTPS_Server;
// var Heapdump = require("heapdump");
var KKuTu = require('./kkutu');
var GLOBAL = require("../sub/global.json");
var WebAuth = require("../sub/webauth");
var Const = require("../const");
var JLog = require('../sub/jjlog');
var Secure = require('../sub/secure');
var Recaptcha = require('../sub/recaptcha');
var UserLog = require('./userlog');

var MainDB;

var Server;
var DIC = {};
var DNAME = {};
var ROOM = {};
var CHAN = {};

var T_ROOM = {};
var T_USER = {};

var SID;
var WDIC = {};

const DEVELOP = exports.DEVELOP = global.test || false;
const GUEST_PERMISSION = exports.GUEST_PERMISSION = {
	'create': true,
	'enter': true,
	'talk': true,
	'practice': true,
	'ready': true,
	'start': true,
	'invite': true,
	'inviteRes': true,
	'kick': true,
	'kickVote': true,
	'wp': true
};
const ENABLE_ROUND_TIME = exports.ENABLE_ROUND_TIME = [5, 10, 30, 60, 90, 120, 150];
const ENABLE_FORM = exports.ENABLE_FORM = ["S", "J"];
const MODE_LENGTH = exports.MODE_LENGTH = Const.GAME_TYPE.length;
const PORT = process.env['KKUTU_PORT'];

process.on('uncaughtException', function (err) {
	var text = `:${PORT} [${new Date().toLocaleString()}] ERROR: ${err.toString()}\n${err.stack}\n`;

	File.appendFile("/jjolol/KKUTU_ERROR.log", text, function (res) {
		JLog.error(`마스터에서 오류가 발생했습니다!`);
		console.log(text);
	});
});
function processAdmin(id, value) {
	var cmd, temp, i, j;

	value = value.replace(/^(#\w+\s+)?(.+)/, function (v, p1, p2) {
		if (p1) cmd = p1.slice(1).trim();
		return p2;
	});
	switch (cmd) {
		case "yell":
			KKuTu.publish('yell', { value: value });
			return null;
		case "kill":
			if (temp = DIC[value]) {
				temp.socket.send('{"type":"error","code":410}');
				temp.socket.close();
			}
			return null;
		case "closeroom":
			if (temp = ROOM[value]) {
				if (CHAN[temp.channel]) {
					CHAN[temp.channel].send({ type: "room-close", id: temp.id });
					JLog.info(`[Admin] 방 ${temp.id} 강제 삭제 요청`);
				}
			}
			return null;
		case "roomtitle":
			var roomTitle = value.match(/^(\d+)\s+(.+)$/);
			if (roomTitle && (temp = ROOM[roomTitle[1]])) {
				if (CHAN[temp.channel]) {
					CHAN[temp.channel].send({ type: "room-title", id: temp.id, title: roomTitle[2].trim().substr(0, 20) });
					JLog.info(`[Admin] 방 ${temp.id} 제목 변경 요청`);
				}
			}
			return null;
		case "tailroom":
			if (temp = ROOM[value]) {
				if (T_ROOM[value] == id) {
					i = true;
					delete T_ROOM[value];
				} else T_ROOM[value] = id;
				if (DIC[id]) DIC[id].send('tail', { a: i ? "trX" : "tr", rid: temp.id, id: id, msg: { pw: temp.password, players: temp.players } });
			}
			return null;
		case "tailuser":
			if (temp = DIC[value]) {
				if (T_USER[value] == id) {
					i = true;
					delete T_USER[value];
				} else T_USER[value] = id;
				temp.send('test');
				if (DIC[id]) DIC[id].send('tail', { a: i ? "tuX" : "tu", rid: temp.id, id: id, msg: temp.getData() });
			}
			return null;
		case "dump":
			if (DIC[id]) DIC[id].send('yell', { value: "This feature is not supported..." });
			/*Heapdump.writeSnapshot("/home/kkutu_memdump_" + Date.now() + ".heapsnapshot", function(err){
				if(err){
					JLog.error("Error when dumping!");
					return JLog.error(err.toString());
				}
				if(DIC[id]) DIC[id].send('yell', { value: "DUMP OK" });
				JLog.success("Dumping success.");
			});*/
			return null;
		/* Enhanced User Block System [S] */
		case 'ban':
			try {
				var args = value.split(",");
				if (args.length == 2) {
					MainDB.users.update(['_id', args[0].trim()]).set(['black', args[1].trim()]).on();
				} else if (args.length == 3) {
					MainDB.users.update(['_id', args[0].trim()]).set(['black', args[1].trim()], ['blockedUntil', addDate(parseInt(args[2].trim()))]).on();
				} else return null;

				JLog.info(`[Block] 사용자 #${args[0].trim()}(이)가 이용제한 처리되었습니다.`);

				if (temp = DIC[args[0].trim()]) {
					temp.socket.send('{"type":"error","code":410}');
					temp.socket.close();
				}
			} catch (e) {
				processAdminErrorCallback(e, id);
			}
			return null;
		case 'ipban':
			try {
				var args = value.split(",");
				if (args.length == 2) {
					MainDB.ip_block.update(['_id', args[0].trim()]).set(['reasonBlocked', args[1].trim()]).on();
				} else if (args.length == 3) {
					MainDB.ip_block.update(['_id', args[0].trim()]).set(['reasonBlocked', args[1].trim()], ['ipBlockedUntil', addDate(parseInt(args[2].trim()))]).on();
				} else return null;

				JLog.info(`[Block] IP 주소 ${args[0].trim()}(이)가 이용제한 처리되었습니다.`);
			} catch (e) {
				processAdminErrorCallback(e, id);
			}
			return null;
		case 'unban':
			try {
				MainDB.users.update(['_id', value]).set(['black', null], ['blockedUntil', 0]).on();
				JLog.info(`[Block] 사용자 #${value}(이)가 이용제한 해제 처리되었습니다.`);
			} catch (e) {
				processAdminErrorCallback(e, id);
			}
			return null;
		case 'ipunban':
			try {
				MainDB.ip_block.update(['_id', value]).set(['reasonBlocked', null], ['ipBlockedUntil', 0]).on();
				JLog.info(`[Block] IP 주소 ${value}(이)가 이용제한 해제 처리되었습니다.`);
			} catch (e) {
				processAdminErrorCallback(e, id);
			}
			return null;
		/* Enhanced User Block System [E] */
	}
	return value;
}
/* Enhanced User Block System [S] */
function addDate(num) {
	if (isNaN(num)) return;
	return Date.now() + num * 24 * 60 * 60 * 1000;
}

function processAdminErrorCallback(error, id) {
	DIC[id].send('notice', { value: `명령을 처리하는 도중 오류가 발생하였습니다: ${error}` });
	JLog.warn(`[Block] 명령을 처리하는 도중 오류가 발생하였습니다: ${error}`);
}
/* Enhanced User Block System [E] */
function checkTailUser(id, place, msg) {
	var temp;

	if (temp = T_USER[id]) {
		if (!DIC[temp]) {
			delete T_USER[id];
			return;
		}
		DIC[temp].send('tail', { a: "user", rid: place, id: id, msg: msg });
	}
}
var LAST_REPORT = {};

function escapeDiscord(text) {
	return String(text || "").replace(/([\\*_~`|>#@:<\[\]()-])/g, "\\$1");
}
function describeReportUser($c) {
	var name = $c.nickname || $c.profile.title || $c.profile.name || "?";
	var tag = $c.guest ? " [GUEST]" : ($c.fixedNick ? " [고정닉]" : " #" + Const.getNickCode($c.id));

	return escapeDiscord(name) + tag + "\n`" + $c.id + "`";
}
function describeReportPlace($c) {
	var room = $c.place && ROOM[$c.place];

	if (!room) return "로비";
	return room.id + "번 방 - " + escapeDiscord(room.title) + (room.gaming ? " (게임 중)" : "");
}
function getLogName(id) {
	return DIC[id] ? KKuTu.getCallName(DIC[id]) : String(id);
}
function buildReportLog($reporter, $target, reason, detail) {
	var lines = UserLog.dump($target.id);
	var preview = lines.slice(-8).join("\n");
	var minutes = Math.round(UserLog.KEEP_TIME / 60000);
	var file = [
		"[신고 대상] " + getLogName($target.id) + " (" + $target.id + ")",
		"[신고자] " + getLogName($reporter.id) + " (" + $reporter.id + ")",
		"[사유] " + reason,
		"[내용] " + detail,
		"[접수 시각] " + UserLog.formatTime(Date.now(), true),
		"",
		"===== 신고 대상의 최근 " + minutes + "분 기록 (" + lines.length + "건) =====",
		lines.length ? lines.join("\n") : "(기록 없음)"
	].join("\n");

	if (preview.length > 950) preview = "…" + preview.slice(-950);
	return {
		count: lines.length,
		minutes: minutes,
		preview: lines.length ? "```\n" + preview.replace(/`/g, "ˋ") + "\n```" : "기록 없음",
		file: file
	};
}
function sendReportToDiscord($reporter, $target, reason, detail, callback) {
	var payload, url, req, log, body, boundary, filename;

	if (!GLOBAL.DISCORD_WEBHOOK_URL) {
		JLog.warn("신고 웹훅(DISCORD_WEBHOOK_URL)이 설정되지 않아 신고를 전달하지 못했습니다.");
		return callback(false);
	}
	log = buildReportLog($reporter, $target, reason, detail);
	filename = "report_" + String($target.id).replace(/[^\w-]/g, "") + "_" + Date.now() + ".txt";
	payload = JSON.stringify({
		username: "KKuTu 신고 봇",
		allowed_mentions: { parse: [] },
		attachments: [{ id: 0, filename: filename }],
		embeds: [{
			title: "신고 접수 - " + reason,
			color: 0xDC3545,
			description: "```\n" + detail.replace(/`/g, "ˋ") + "\n```",
			fields: [
				{ name: "신고 대상", value: describeReportUser($target), inline: true },
				{ name: "신고자", value: describeReportUser($reporter), inline: true },
				{ name: "대상 위치", value: describeReportPlace($target), inline: false },
				{ name: "대상 IP", value: escapeDiscord($target.remoteAddress || "알 수 없음"), inline: false },
				{ name: "대상의 최근 " + log.minutes + "분 기록 " + log.count + "건 (전체는 첨부 파일)", value: log.preview, inline: false }
			],
			timestamp: new Date().toISOString()
		}]
	});
	try {
		url = new URL(GLOBAL.DISCORD_WEBHOOK_URL);
	} catch (e) {
		JLog.error("신고 웹훅 주소가 올바르지 않습니다.");
		return callback(false);
	}
	boundary = "----KKuTuReport" + Date.now().toString(16);
	body = Buffer.concat([
		Buffer.from("--" + boundary + "\r\nContent-Disposition: form-data; name=\"payload_json\"\r\nContent-Type: application/json\r\n\r\n" + payload + "\r\n"),
		Buffer.from("--" + boundary + "\r\nContent-Disposition: form-data; name=\"files[0]\"; filename=\"" + filename + "\"\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n"),
		Buffer.from("\ufeff" + log.file, "utf8"),
		Buffer.from("\r\n--" + boundary + "--\r\n")
	]);
	req = https.request(url, {
		method: 'POST',
		timeout: 10000,
		headers: { 'Content-Type': "multipart/form-data; boundary=" + boundary, 'Content-Length': body.length }
	}, function (res) {
		res.resume();
		if (res.statusCode >= 200 && res.statusCode < 300) return callback(true);
		JLog.error("디스코드 웹훅 응답 오류: HTTP " + res.statusCode);
		callback(false);
	});
	req.on('timeout', function () {
		req.destroy(new Error("timeout"));
	});
	req.on('error', function (e) {
		JLog.error("디스코드 웹훅 오류: " + e.message);
		callback(false);
	});
	req.end(body);
}
function handleReport(reporterId, msg) {
	var $c = DIC[reporterId];
	var $target = DIC[msg.target];
	var reason = Const.REPORT_REASONS.hasOwnProperty(msg.reason) ? Const.REPORT_REASONS[msg.reason] : null;
	var detail = typeof msg.detail == "string" ? msg.detail.trim() : "";
	var now = Date.now();

	if (!$c) return;
	if ($c.guest && !GUEST_PERMISSION.report) return $c.sendError(458);
	if (!reason || !detail || detail.length > Const.REPORT_DETAIL_MAX) return $c.sendError(483);
	if (!$target) return $c.sendError(450);
	if ($target.id == $c.id) return $c.sendError(485);
	if (LAST_REPORT[$c.id] && now - LAST_REPORT[$c.id] < Const.REPORT_COOLDOWN) return $c.sendError(482);

	LAST_REPORT[$c.id] = now;
	sendReportToDiscord($c, $target, reason, detail, function (ok) {
		if (!ok) delete LAST_REPORT[$c.id];
		if (!DIC[$c.id]) return;
		if (ok) {
			JLog.info("신고 접수 #" + $c.id + " -> #" + $target.id + " (" + msg.reason + ")");
			$c.send('reportDone', { target: $target.id });
		} else $c.sendError(484);
	});
}
function narrateFriends(id, friends, stat) {
	if (!friends) return;
	var fl = Object.keys(friends);

	if (!fl.length) return;

	MainDB.users.find(['_id', { $in: fl }], ['server', /^\w+$/]).limit(['server', true]).on(function ($fon) {
		var i, sf = {}, s;

		for (i in $fon) {
			if (!sf[s = $fon[i].server]) sf[s] = [];
			sf[s].push($fon[i]._id);
		}
		if (DIC[id]) DIC[id].send('friends', { list: sf });

		if (sf[SID]) {
			KKuTu.narrate(sf[SID], 'friend', { id: id, s: SID, stat: stat });
			delete sf[SID];
		}
		for (i in WDIC) {
			WDIC[i].send('narrate-friend', { id: id, s: SID, stat: stat, list: sf });
			break;
		}
	});
}
Cluster.on('message', function (worker, msg) {
	var temp;

	switch (msg.type) {
		case "admin":
			if (DIC[msg.id] && DIC[msg.id].admin) processAdmin(msg.id, msg.value);
			break;
		case "tail-report":
			if (temp = T_ROOM[msg.place]) {
				if (!DIC[temp]) delete T_ROOM[msg.place];
				DIC[temp].send('tail', { a: "room", rid: msg.place, id: msg.id, msg: msg.msg });
			}
			checkTailUser(msg.id, msg.place, msg.msg);
			UserLog.record(msg.id, msg.place, msg.msg, getLogName);
			break;
		case "okg":
			if (DIC[msg.id]) DIC[msg.id].onOKG(msg.time);
			break;
		case "kick":
			if (DIC[msg.target]) DIC[msg.target].socket.close();
			break;
		case "invite":
			if (!DIC[msg.target]) {
				worker.send({ type: "invite-error", target: msg.id, code: 417 });
				break;
			}
			if (DIC[msg.target].place != 0) {
				worker.send({ type: "invite-error", target: msg.id, code: 417 });
				break;
			}
			if (!GUEST_PERMISSION.invite) if (DIC[msg.target].guest) {
				worker.send({ type: "invite-error", target: msg.id, code: 422 });
				break;
			}
			if (DIC[msg.target].guest && ROOM[msg.place] && ROOM[msg.place].opts.noguest) {
				worker.send({ type: "invite-error", target: msg.id, code: 478 });
				break;
			}
			if (DIC[msg.target]._invited) {
				worker.send({ type: "invite-error", target: msg.id, code: 419 });
				break;
			}
			DIC[msg.target]._invited = msg.place;
			DIC[msg.target].send('invited', { from: msg.place });
			break;
		case "room-new":
			if (ROOM[msg.room.id] || !DIC[msg.target]) { // 이미 그런 ID의 방이 있다... 그 방은 없던 걸로 해라.
				worker.send({ type: "room-invalid", room: msg.room });
			} else {
				ROOM[msg.room.id] = new KKuTu.Room(msg.room, msg.room.channel);
			}
			break;
		case "room-come":
			if (ROOM[msg.id] && DIC[msg.target]) {
				ROOM[msg.id].come(DIC[msg.target]);
			} else {
				JLog.warn(`잘못된 방 접속 id=${msg.id}&target=${msg.target}`);
			}
			break;
		case "room-spectate":
			if (ROOM[msg.id] && DIC[msg.target]) {
				ROOM[msg.id].spectate(DIC[msg.target], msg.pw);
			} else {
				JLog.warn(`잘못된 방 연습 id=${msg.id}&target=${msg.target}`);
			}
			break;
		case "room-go":
			if (ROOM[msg.id] && DIC[msg.target]) {
				ROOM[msg.id].go(DIC[msg.target]);
			} else {
				// 나가기 말고 연결 자체가 끊겼을 때 생기는 듯 하다.
				JLog.warn(`잘못된 방 퇴장 id=${msg.id}&target=${msg.target}`);
				if (ROOM[msg.id] && ROOM[msg.id].players) {
					// 이 때 수동으로 지워준다.
					var x = ROOM[msg.id].players.indexOf(msg.target);

					if (x != -1) {
						ROOM[msg.id].players.splice(x, 1);
						JLog.warn(`^ 확인됨`);
					}
				}
				if (msg.removed) delete ROOM[msg.id];
			}
			break;
		case "user-publish":
			if (temp = DIC[msg.data.id]) {
				for (var i in msg.data) {
					temp[i] = msg.data[i];
				}
			}
			break;
		case "room-publish":
			if (temp = ROOM[msg.data.room.id]) {
				for (var i in msg.data.room) {
					temp[i] = msg.data.room[i];
				}
				temp.password = msg.password;
			}
			KKuTu.publish('room', msg.data);
			break;
		case "room-expired":
			if (msg.create && ROOM[msg.id]) {
				for (var i in ROOM[msg.id].players) {
					var $c = DIC[ROOM[msg.id].players[i]];

					if ($c) $c.send('roomStuck');
				}
				delete ROOM[msg.id];
			}
			break;
		case "room-invalid":
			delete ROOM[msg.room.id];
			break;
		case "room-alive":
			if (!Array.isArray(msg.ids)) break;
			for (var i in ROOM) {
				if (ROOM[i].channel != msg.channel) continue;
				if (msg.ids.indexOf(String(i)) != -1) continue;
				temp = ROOM[i].id;
				delete ROOM[i];
				JLog.warn(`유령 방 ${temp} 목록에서 제거`);
				KKuTu.publish('room', { room: { id: temp, players: [] } });
			}
			break;
		case "report":
			handleReport(msg.id, msg.msg || {});
			break;
		default:
			JLog.warn(`처리되지 않은 IPC 메시지 유형: ${msg.type}`);
	}
});
KKuTu.onClientLog = function ($c, msg) {
	UserLog.record($c.id, $c.place, msg, getLogName);
};
exports.init = function (_SID, _CHAN) {
	SID = _SID;
	CHAN = _CHAN;
	MainDB = require('../Web/db');

	MainDB.ready = function () {
		JLog.success("마스터 DB가 준비되었습니다.");

		MainDB.users.update(['server', SID]).set(['server', ""]).on();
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
		Server.on('connection', function (socket, info) {
			var key = info.url.slice(1);
			var $c;

			socket.on('error', function (err) {
				JLog.warn("ws #" + key + "에서 오류 발생: " + err.toString());
			});
			if (WebAuth.verify(info.headers)) {
				if (WDIC[key]) WDIC[key].socket.close();
				WDIC[key] = new KKuTu.WebServer(socket);
				JLog.info(`새 웹 서버 #${key}`);
				WDIC[key].socket.on('close', function () {
					JLog.alert(`웹 서버 종료 #${key}`);
					WDIC[key].socket.removeAllListeners();
					delete WDIC[key];
				});
				return;
			}
			if (Object.keys(DIC).length >= Const.KKUTU_MAX) {
				socket.send(`{ "type": "error", "code": "full" }`);
				return;
			}
			MainDB.session.findOne(['_id', key]).limit(['profile', true]).on(function ($body) {
				let profile = null;
				let isGuest = false;

				if ($body && $body.profile) {
					profile = $body.profile;
					isGuest = (profile.guest === true) || (profile.id === key);
				} else {
					profile = { id: key, guest: true };
					isGuest = true;
				}

				$c = new KKuTu.Client(socket, profile, key);
				$c.admin = GLOBAL.ADMIN.indexOf($c.id) != -1;
				/* Enhanced User Block System [S] */
				$c.remoteAddress = GLOBAL.USER_BLOCK_OPTIONS.USE_X_FORWARDED_FOR ? info.connection.remoteAddress : (info.headers['x-forwarded-for'] || info.connection.remoteAddress);
				/* Enhanced User Block System [E] */

				if (!$c.id || typeof $c.id !== 'string' || $c.id.length === 0 || $c.id.includes('undefined')) {
					JLog.warn(`잘못된 클라이언트 ID 감지: id="${$c.id}", key="${key}", profile=${$body ? '발견됨' : '발견되지 않음'}`);
					$c.sendError(409);
					$c.socket.close();
					return;
				}

				if (DIC[$c.id]) {
					DIC[$c.id].sendError(408);
					DIC[$c.id].socket.close();
				}
				if (DEVELOP && !Const.TESTER.includes($c.id)) {
					$c.sendError(500);
					$c.socket.close();
					return;
				}
				/* Enhanced User Block System [S] */
				if (GLOBAL.USER_BLOCK_OPTIONS.USE_MODULE && ((GLOBAL.USER_BLOCK_OPTIONS.BLOCK_IP_ONLY_FOR_GUEST && $c.guest) || !GLOBAL.USER_BLOCK_OPTIONS.BLOCK_IP_ONLY_FOR_GUEST)) {
					MainDB.ip_block.findOne(['_id', $c.remoteAddress]).on(function ($body) {
						if ($body && $body.reasonBlocked) {
							if ($body.ipBlockedUntil < Date.now()) {
								MainDB.ip_block.update(['_id', $c.remoteAddress]).set(['ipBlockedUntil', 0], ['reasonBlocked', null]).on();
								JLog.info(`IP 주소 ${$c.remoteAddress}의 이용제한이 해제되었습니다.`);
							}
							else {
								$c.socket.send(JSON.stringify({
									type: 'error',
									code: 446,
									reasonBlocked: !$body.reasonBlocked ? GLOBAL.USER_BLOCK_OPTIONS.DEFAULT_BLOCKED_TEXT : $body.reasonBlocked,
									ipBlockedUntil: !$body.ipBlockedUntil ? GLOBAL.USER_BLOCK_OPTIONS.BLOCKED_FOREVER : $body.ipBlockedUntil
								}));
								$c.socket.close();
								return;
							}
						}
					});
				}
				/* Enhanced User Block System [E] */
				if ($c.isAjae === null) {
					$c.sendError(441);
					$c.socket.close();
					return;
				}
				$c.refresh().then(function (ref) {
					/* Enhanced User Block System [S] */
					let isBlockRelease = false;

					if (ref.blockedUntil < Date.now()) {
						DIC[$c.id] = $c;
						MainDB.users.update(['_id', $c.id]).set(['blockedUntil', 0], ['black', null]).on();
						JLog.info(`사용자 #${$c.id}의 이용제한이 해제되었습니다.`);
						isBlockRelease = true;
					}
					/* Enhanced User Block System [E] */

					/* Enhanced User Block System [S] */
					if (ref.result == 200 || isBlockRelease) {
						/* Enhanced User Block System [E] */
						DIC[$c.id] = $c;
						KKuTu.setNameKeys(DNAME, $c);
						if (($c.guest && GLOBAL.GOOGLE_RECAPTCHA_TO_GUEST) || GLOBAL.GOOGLE_RECAPTCHA_TO_USER) {
							$c.socket.send(JSON.stringify({
								type: 'recaptcha',
								siteKey: GLOBAL.GOOGLE_RECAPTCHA_SITE_KEY
							}));
						} else {
							$c.passRecaptcha = true;

							joinNewUser($c);
						}
					} else {
						/* Enhanced User Block System [S] */
						if (ref.blockedUntil) $c.send('error', {
							code: ref.result, message: ref.black, blockedUntil: ref.blockedUntil
						});
						else $c.send('error', {
							code: ref.result, message: ref.black
						});
						/* Enhanced User Block System [E] */

						$c._error = ref.result;
						$c.socket.close();
						// JLog.info("Black user #" + $c.id);
					}
				});
			});
		});
		Server.on('error', function (err) {
			JLog.warn("ws에서 오류 발생: " + err.toString());
		});
		KKuTu.init(MainDB, DIC, ROOM, GUEST_PERMISSION, CHAN);
	};
};

function joinNewUser($c) {
	$c.send('welcome', {
		id: $c.id,
		guest: $c.guest,
		box: $c.box,
		nickname: $c.nickname,
		exordial: $c.exordial,
		playTime: $c.data.playTime,
		okg: $c.okgCount,
		users: KKuTu.getUserList(),
		rooms: KKuTu.getRoomList(),
		friends: $c.friends,
		admin: $c.admin,
		test: global.test,
		caj: $c._checkAjae ? true : false
	});

	narrateFriends($c.id, $c.friends, "on");
	KKuTu.publish('conn', { user: $c.getData() });

	UserLog.add($c.id, 0, "접속");
	JLog.info("새 사용자 #" + $c.id);
}

KKuTu.onClientMessage = function ($c, msg) {
	if (!msg) return;

	if ($c.passRecaptcha) {
		processClientRequest($c, msg);
	} else {
		if (msg.type === 'recaptcha') {
			Recaptcha.verifyRecaptcha(msg.token, $c.remoteAddress, function (success) {
				if (success) {
					$c.passRecaptcha = true;

					joinNewUser($c);

					processClientRequest($c, msg);
				} else {
					JLog.warn(`IP ${$c.remoteAddress}에서 Recaptcha 실패`);

					$c.sendError(447);
					$c.socket.close();
				}
			});
		}
	}
};

function processClientRequest($c, msg) {
	var stable = true;
	var temp;
	var now = (new Date()).getTime();

	switch (msg.type) {
		case 'yell':
			if (!msg.value) return;
			if (!$c.admin) return;

			$c.publish('yell', { value: msg.value });
			break;
		case 'refresh':
			$c.refresh();
			break;
		case 'updateProfile':
			if ($c.guest) return;
			$c.refresh().then(function () {
				var data = { id: $c.id, nickname: $c.nickname, exordial: $c.exordial, fixed: !!$c.fixedNick };

				KKuTu.setNameKeys(DNAME, $c);
				for (let i in DIC) DIC[i].send('updateUser', data);
			});
			break;
		case 'talk':
			if (!msg.value) return;
			if (typeof msg.value != 'string') return;
			if (msg.whisper && typeof msg.whisper != 'string') return;
			if (!GUEST_PERMISSION.talk) if ($c.guest) {
				$c.send('error', { code: 401 });
				return;
			}
			msg.value = msg.value.substr(0, 200);
			if ($c.admin) {
				if (!processAdmin($c.id, msg.value)) break;
			}
			checkTailUser($c.id, $c.place, msg);
			if (msg.whisper) {
				msg.whisper.split(',').forEach(v => {
					if (temp = DIC[DNAME[v]]) {
						temp.send('chat', {
							from: KKuTu.getCallName($c),
							profile: $c.profile,
							value: msg.value
						});
					} else {
						$c.sendError(424, v);
					}
				});
			} else {
				$c.chat(msg.value);
			}
			break;
		case 'friendAdd':
			if (!msg.target) return;
			if ($c.guest) return;
			if ($c.id == msg.target) return;
			if (Object.keys($c.friends).length >= 100) return $c.sendError(452);
			if (temp = DIC[msg.target]) {
				if (temp.guest) return $c.sendError(453);
				if ($c._friend == temp.id) return $c.sendError(454);
				$c._friend = temp.id;
				temp.send('friendAdd', { from: $c.id });
			} else {
				$c.sendError(450);
			}
			break;
		case 'friendAddRes':
			if (!(temp = DIC[msg.from])) return;
			if (temp._friend != $c.id) return;
			if (msg.res) {
				// $c와 temp가 친구가 되었다.
				$c.addFriend(temp.id);
				temp.addFriend($c.id);
			}
			temp.send('friendAddRes', { target: $c.id, res: msg.res });
			delete temp._friend;
			break;
		case 'friendEdit':
			if (!$c.friends) return;
			if (!$c.friends[msg.id]) return;
			$c.friends[msg.id] = (msg.memo || "").slice(0, 50);
			$c.flush(false, false, true);
			$c.send('friendEdit', { friends: $c.friends });
			break;
		case 'friendRemove':
			if (!$c.friends) return;
			if (!$c.friends[msg.id]) return;
			$c.removeFriend(msg.id);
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

			msg.code = false;
			msg.limit = Number(msg.limit);
			msg.mode = Number(msg.mode);
			msg.round = Number(msg.round);
			msg.time = Number(msg.time);

			if (isNaN(msg.limit)) stable = false;
			if (isNaN(msg.mode)) stable = false;
			if (isNaN(msg.round)) stable = false;
			if (isNaN(msg.time)) stable = false;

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
		case 'inviteRes':
			if (!(temp = ROOM[msg.from])) return;
			if (!GUEST_PERMISSION.inviteRes) if ($c.guest) return;
			if ($c._invited != msg.from) return;
			if (msg.res) {
				$c.enter({ id: $c._invited }, false, true);
			} else {
				if (DIC[temp.master]) DIC[temp.master].send('inviteNo', { target: $c.id });
			}
			delete $c._invited;
			break;
		/* 망할 셧다운제
		case 'caj':
			if(!$c._checkAjae) return;
			clearTimeout($c._checkAjae);
			if(msg.answer == "yes") $c.confirmAjae(msg.input);
			else if(KKuTu.NIGHT){
				$c.sendError(440);
				$c.socket.close();
			}
			break;
		*/
		case 'report':
			handleReport($c.id, msg);
			break;
		case 'test':
			checkTailUser($c.id, $c.place, msg);
			break;
		default:
			break;
	}
}
KKuTu.onClientClosed = function ($c, code) {
	if (DIC[$c.id] && DIC[$c.id] !== $c) {
		if ($c.socket) $c.socket.removeAllListeners();
		JLog.alert("이전 연결 퇴장 #" + $c.id);
		return;
	}
	delete DIC[$c.id];
	if ($c._error != 409 && !$c.admin) MainDB.users.update(['_id', $c.id]).set(['server', ""]).on();
	KKuTu.clearNameKeys(DNAME, $c);
	if ($c.socket) $c.socket.removeAllListeners();
	if ($c.friends) narrateFriends($c.id, $c.friends, "off");
	KKuTu.publish('disconn', { id: $c.id });
	UserLog.add($c.id, $c.place, "접속 종료");

	JLog.alert("퇴장 #" + $c.id);
};
