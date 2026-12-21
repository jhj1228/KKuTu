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

var Const = require('../../const');
var Lizard = require('../../sub/lizard');
var DB;
var DIC;

const ROBOT_START_DELAY = [1200, 800, 400, 200, 50, 0];
const ROBOT_TYPE_COEF = [1250, 750, 500, 250, 100, 0];
const ROBOT_THINK_COEF = [4, 2, 1, 0, 0, 0];
const ROBOT_HIT_LIMIT = [9999];
const ROBOT_LENGTH_LIMIT = [3, 4, 9, 15, 20, 99];
const RIEUL_TO_NIEUN = [4449, 4450, 4457, 4460, 4462, 4467];
const RIEUL_TO_IEUNG = [4451, 4455, 4456, 4461, 4466, 4469];
const NIEUN_TO_IEUNG = [4455, 4461, 4466, 4469];

exports.init = function (_DB, _DIC) {
	DB = _DB;
	DIC = _DIC;
};
exports.getTitle = function () {
	var R = new Lizard.Tail();
	var my = this;
	var l = my.rule;
	var EXAMPLE;
	var eng, ja;

	if (!l) {
		R.go("undefinedd");
		return R;
	}
	if (!l.lang) {
		R.go("undefinedd");
		return R;
	}
	EXAMPLE = Const.EXAMPLE_TITLE[l.lang];
	my.game.dic = {};

	switch (Const.GAME_TYPE[my.mode]) {
		case 'EKT':
		case 'ESH':
			eng = "^" + String.fromCharCode(97 + Math.floor(Math.random() * 26));
			break;
		case 'KAT':
		case 'KKT':
			my.game.wordLength = 3;
			ja = 44032 + 588 * Math.floor(Math.random() * 18);
			eng = "^[\\u" + ja.toString(16) + "-\\u" + (ja + 587).toString(16) + "]";
			break;
		case 'KMH':
		case 'KRH':
		case 'KSH':
		case 'KKK':
		case 'KAP':
			ja = 44032 + 588 * Math.floor(Math.random() * 18);
			eng = "^[\\u" + ja.toString(16) + "-\\u" + (ja + 587).toString(16) + "]";
			break;
	}
	function goExample() {
		var gameType = Const.GAME_TYPE[my.mode];
		var isRev = gameType == "KAP" || gameType == "KAT";
		var table = my.getWordTable(l.lang);

		if (!hasPosPick(my.opts)) return R.go(EXAMPLE);
		table.find.apply(table, getWordQuery.call(my, getPattern(gameType, "[가-힣]", my.game.wordLength))).limit(['_id', true]).limit(2000).on(function ($md) {
			var count = {};
			var chars, title = "";

			$md.forEach(function (item) {
				var c = isRev ? item._id.slice(-1) : item._id.charAt(0);

				count[c] = (count[c] || 0) + 1;
			});
			chars = shuffle(Object.keys(count).sort(function (a, b) { return count[b] - count[a]; }).slice(0, Math.max(10, my.round)));
			if (!chars.length) return R.go(EXAMPLE);
			while (title.length < my.round) title += chars[title.length % chars.length];
			R.go(title);
		});
	}
	function tryTitle(h) {
		if (h > 50) {
			goExample();
			return;
		}
		var findArgs = [
			['_id', new RegExp(eng + ".{" + Math.max(1, my.round - 1) + "}$")]
		];

		if (l.lang == "ko") {
			if (!my.opts.moreword) findArgs.push(['type', Const.KOR_GROUP]);
		} else {
			findArgs.push(['_id', Const.ENG_ID]);
		}

		my.getWordTable(l.lang).find.apply(my.getWordTable(l.lang), findArgs).limit(20).on(function ($md) {
			var list;

			if ($md.length) {
				list = shuffle($md);
				checkTitle(list.shift()._id).then(onChecked);

				function onChecked(v) {
					if (v) R.go(v);
					else if (list.length) checkTitle(list.shift()._id).then(onChecked);
					else goExample();
				}
			} else {
				tryTitle(h + 10);
			}
		});
	}
	function checkTitle(title) {
		var R = new Lizard.Tail();
		var i, list = [];
		var len;

		if (title == null) {
			R.go(null);
		} else {
			len = title.length;
			for (i = 0; i < len; i++) list.push(getAuto.call(my, title[i], getSubChar.call(my, title[i]), 2));

			Lizard.all(list).then(function (res) {
				for (i in res) {
					if (!res[i] || res[i].length <= 5) return R.go(null);
				}

				return R.go(title);
			});
		}
		return R;
	}
	tryTitle(10);

	return R;
};
exports.roundReady = function () {
	var my = this;
	if (!my.game.title) return;

	clearTimeout(my.game.turnTimer);
	my.game.round++;
	my.game.roundTime = my.time * 1000;
	if (my.game.round <= my.round) {
		my.game.char = my.game.title[my.game.round - 1];
		my.game.subChar = getSubChar.call(my, my.game.char);
		my.game.chain = [];
		if (my.opts.mission) my.game.mission = getMission(my.rule.lang);
		if (my.connRule === 'ii') {
			my.game.wordLength = 2;
		} else if (my.connRule === 'sasa') {
			my.game.wordLength = 4;
		} else if (my.connRule === 'sami') {
			my.game.wordLength = 2;
		} else if (my.connRule === 'samsam') {
			my.game.wordLength = 3;
		}

		my.byMaster('roundReady', {
			round: my.game.round,
			char: my.game.char,
			subChar: my.game.subChar,
			mission: my.game.mission
		}, true);
		my.game.turnTimer = setTimeout(my.turnStart, 2400);
	} else {
		my.roundEnd();
	}
};
exports.turnStart = function (force) {
	var my = this;
	var speed;
	var si;

	if (!my.game.chain) return;
	my.game.roundTime = Math.min(my.game.roundTime, Math.max(10000, 150000 - my.game.chain.length * 1500));
	speed = my.getTurnSpeed(my.game.roundTime);
	clearTimeout(my.game.turnTimer);
	clearTimeout(my.game.robotTimer);
	my.game.late = false;
	my.game.turnTime = 15000 - 1400 * speed;
	my.game.turnAt = (new Date()).getTime();
	if (my.connRule === 'sami') {
		my.game.wordLength = (my.game.wordLength == 3) ? 2 : 3;
	}

	my.byMaster('turnStart', {
		turn: my.game.turn,
		char: my.game.char,
		subChar: my.game.subChar,
		speed: speed,
		roundTime: my.game.roundTime,
		turnTime: my.game.turnTime,
		mission: my.game.mission,
		wordLength: my.game.wordLength,
		seq: force ? my.game.seq : undefined
	}, true);
	my.game.turnTimer = setTimeout(my.turnEnd, Math.min(my.game.roundTime, my.game.turnTime + 100));
	if (si = my.game.seq[my.game.turn]) if (si.robot) {
		si._done = [];
		my.readyRobot(si);
	}
};
exports.turnEnd = function () {
	var my = this;
	var target;
	var score;

	if (!my.game.seq) return;
	target = DIC[my.game.seq[my.game.turn]] || my.game.seq[my.game.turn];

	if (my.game.loading) {
		my.game.turnTimer = setTimeout(my.turnEnd, 100);
		return;
	}
	my.game.late = true;
	if (target) if (target.game) {
		if (my.opts.boom) {
			score = -target.game.score;
			target.game.score = 0;
		} else {
			score = Const.getPenalty(my.game.chain, target.game.score);
			target.game.score += score;
		}
	}
	getAuto.call(my, my.game.char, my.game.subChar, 0).then(function (w) {
		my.byMaster('turnEnd', {
			ok: false,
			target: target ? target.id : null,
			score: score,
			hint: w
		}, true);
		my.game._rrt = setTimeout(my.roundReady, 3000);
	});
	clearTimeout(my.game.robotTimer);
};
exports.submit = function (client, text) {
	var score, l, t;
	var my = this;
	var tv = (new Date()).getTime();
	var mgt = my.game.seq[my.game.turn];

	if (!mgt) return;
	if (!mgt.robot) if (mgt != client.id) return;
	if (!my.game.char) return;

	if (!isChainable(text, my.mode, my.game.char, my.game.subChar)) return client.chat(text);

	var dupCount = 0;
	if (my.game.chain) {
		for (var i = 0; i < my.game.chain.length; i++) {
			if (my.game.chain[i] === text) dupCount++;
		}
	}

	if (my.opts.return) {
		if (dupCount >= 5) return client.publish('turnError', { code: 409, value: text }, true);
	} else {
		if (dupCount > 0) {
			client.publish('turnError', { code: 409, value: text }, true);
			if (client.robot) my.readyRobot(client);
			return;
		}
	}
	if (my.opts.dodoli) {
		if (text.length >= 2 && text.charAt(0) === text.charAt(text.length - 1)) {
			client.publish('turnError', { code: 413, value: text }, true);
			if (client.robot) my.readyRobot(client);
			return;
		}
	}
	l = my.rule.lang;
	my.game.loading = true;
	function onDB($doc) {
		if (!my.game.chain) return;
		var preChar = getChar.call(my, text);
		var preSubChar = getSubChar.call(my, preChar);
		var firstMove = my.game.chain.length < 1;

		function preApproved() {
			function approved() {
				if (my.game.late) return;
				if (!my.game.chain) return;
				if (!my.game.dic) return;

				my.game.loading = false;
				my.game.late = true;
				clearTimeout(my.game.turnTimer);
				t = tv - my.game.turnAt;
				if (my.opts.return && dupCount > 0) {
					score = 0;
				} else {
					score = my.getScore(text, t);
				}
				my.game.dic[text] = (my.game.dic[text] || 0) + 1;
				my.game.chain.push(text);
				my.game.roundTime -= t;
				my.game.char = preChar;
				my.game.subChar = preSubChar;
				client.game.score += score;
				client.publish('turnEnd', {
					ok: true,
					value: text,
					mean: $doc.mean,
					theme: $doc.theme,
					wc: $doc.type,
					score: score,
					bonus: (my.game.mission === true) ? score - my.getScore(text, t, true) : 0,
					baby: $doc.baby,
				}, true);
				if (my.game.mission === true || (my.opts.mission && my.opts.randommission)) {
					my.game.mission = getMission(my.rule.lang);
				}
				setTimeout(function () {
					if (!my.game || !my.game.seq) {
						if (my.turnNext) my.turnNext();
						return;
					}
					if (my.opts.randomturn) {
						if (my.game.roundTime <= 0) {
							my.roundEnd();
							return;
						}

						var len = my.game.seq.length;
						if (len > 0) {
							my.game.turn = Math.floor(Math.random() * len);
							my.turnStart();
							return;
						}
					}
					my.turnNext();
				}, my.game.turnTime / 6);
				if (!client.robot) {
					if (!my.opts.unknownword) {
						client.invokeWordPiece(text, 1);
						my.getWordTable(l).update(['_id', text]).set(['hit', $doc.hit + 1]).on();
					}
				}
			}

			function checkFinal() {
				if (my.opts.unknownword) {
					approved();
					return;
				}
				if (my.opts.manner || my.opts.safe) {
					checkContinuable.call(my, text, preChar, preSubChar).then(function (w) {
						if (!my.game.chain) return;
						if (w) return approved();
						my.game.loading = false;
						client.publish('turnError', { code: my.opts.safe ? 414 : (firstMove ? 402 : 403), value: text }, true);
						if (client.robot) my.readyRobot(client);
					});
				} else if (firstMove) {
					getAuto.call(my, preChar, preSubChar, 1).then(function (w) {
						if (w) approved();
						else {
							my.game.loading = false;
							client.publish('turnError', { code: 402, value: text }, true);
							if (client.robot) {
								my.readyRobot(client);
							}
						}
					});
				} else {
					approved();
				}
			}
			if (my.opts.gentle) {
				getAuto.call(my, preChar, preSubChar, 2).then(function (list) {
					if (list.length <= 7) {
						my.game.loading = false;
						client.publish('turnError', { code: 412, value: text }, true);
						if (client.robot) {
							my.readyRobot(client);
						}
					} else {
						checkFinal();
					}
				});
			} else {
				checkFinal();
			}
		}
		function denied(code) {
			my.game.loading = false;
			client.publish('turnError', { code: code || 404, value: text }, true);
		}
		if (my.opts.unknownword) {
			if (!/^[가-힣ㄱ-ㅎㅏ-ㅣ]+$/.test(text)) {
				denied(411);
				return;
			}
			if ($doc) {
				denied(410);
			} else {
				$doc = {
					mean: "",
					theme: "",
					type: "unknown",
					hit: 0,
					baby: 0
				};
				preApproved();
			}
			return;
		}
		if ($doc) {
			if (!my.opts.injeong && ($doc.flag & Const.KOR_FLAG.INJEONG)) denied();
			else if (my.opts.strict && (!$doc.type.match(Const.KOR_STRICT) || $doc.flag >= 4)) denied(406);
			else if (my.opts.loanword && ($doc.flag & Const.KOR_FLAG.LOANWORD)) denied(405);
			else if (hasPosPick(my.opts) && !Const.getPosRegex(my.opts.pospick).test($doc.type || "")) denied(415);
			else preApproved();
		} else {
			denied();
		}
	}
	function isChainable() {
		var type = Const.GAME_TYPE[my.mode];
		var char = my.game.char, subChar = my.game.subChar;
		var l = char.length;

		if (!text) return false;
		if (text.length <= l) return false;
		if (my.game.wordLength && text.length != my.game.wordLength) return false;
		if (type == "KAP" || type == "KAT") return (text.slice(-1) == char) || (text.slice(-1) == subChar);
		switch (l) {
			case 1: return (text[0] == char) || (text[0] == subChar);
			case 2: return (text.substr(0, 2) == char);
			case 3: return (text.substr(0, 3) == char) || (text.substr(0, 2) == char.slice(1));
			default: return false;
		}
	}
	var queryArgs = [['_id', text]];
	/* if (l == "ko") {
	if (!my.opts.moreword) queryArgs.push(['type', Const.KOR_GROUP]);
	} else {
	queryArgs.push(['_id', Const.ENG_ID]);
	} */

	my.getWordTable(l).findOne.apply(my.getWordTable(l), queryArgs).on(onDB);
};
exports.getScore = function (text, delay, ignoreMission) {
	var my = this;
	var tr = 1 - delay / my.game.turnTime;
	var score, arr;

	if (!text || !my.game.chain || !my.game.dic) return 0;
	score = Const.getPreScore(text, my.game.chain, tr);

	if (my.game.dic[text]) score *= 15 / (my.game.dic[text] + 15);
	if (!ignoreMission) if (arr = text.match(new RegExp(my.game.mission, "g"))) {
		score += score * 0.5 * arr.length;
		my.game.mission = true;
	}
	return Math.round(score);
};
exports.readyRobot = function (robot) {
	var my = this;
	var level = robot.level;
	var delay = ROBOT_START_DELAY[level];
	var ended = {};
	var w, text, i;
	var lmax;
	var round = my.game.round;
	var turn = my.game.turn;
	var isRev = (Const.GAME_TYPE[my.mode] == "KAP" || Const.GAME_TYPE[my.mode] == "KAT");
	if (my.opts.unknownword) {
		const LEN_LIMITS = [4, 7, 10, 15, 20, 50];
		var maxLen = LEN_LIMITS[level] || 50;
		var loopCount;

		if (my.game.wordLength) {
			loopCount = my.game.wordLength - 1;
		} else {
			var randomLen = Math.floor(Math.random() * (maxLen - 2)) + 3;
			if (level >= 5) {
				randomLen = Math.floor(Math.random() * 10) + 40;
			}
			loopCount = randomLen - 1;
		}

		function makeRandomBody() {
			var b = "";
			for (var k = 0; k < loopCount; k++) {
				b += String.fromCharCode(0xAC00 + Math.floor(Math.random() * 11172));
			}
			return b;
		}

		function doTurn(bodyStr) {
			if (isRev) text = bodyStr + my.game.char;
			else text = my.game.char + bodyStr;

			robot._done.push(text);
			const DELAYS = [3000, 2000, 1500, 700, 100, 0];
			scheduleTurn(DELAYS[level]);
		}

		if (my.game.mission && typeof my.game.mission === 'string') {
			var missionBody = "";
			for (var k = 0; k < loopCount; k++) missionBody += my.game.mission;

			var tempText;
			if (isRev) tempText = missionBody + my.game.char;
			else tempText = my.game.char + missionBody;

			if (my.game.chain && my.game.chain.includes(tempText)) {
				doTurn(makeRandomBody());
			} else {
				my.getWordTable().findOne(['_id', tempText]).on(function (doc) {
					if (doc) {
						doTurn(makeRandomBody());
					} else {
						doTurn(missionBody);
					}
				});
			}
		} else {
			doTurn(makeRandomBody());
		}
		return;
	}
	getAuto.call(my, my.game.char, my.game.subChar, 2).then(function (list) {
		if (list.length) {
			list.sort(function (a, b) { return b.hit - a.hit; });

			if (ROBOT_HIT_LIMIT[level] > list[0].hit) {
				denied();
			}
			else {
				if (level >= 3 && !robot._done.length) {
					if (my.opts.manner || my.opts.gentle || my.opts.safe) {
						if (level >= 5) {
							list.sort(function (a, b) { return b._id.length - a._id.length; });
						} else {
							list.sort(function (a, b) { return Math.random() - 0.5; });
						}
						pickList(list);
					} else {

						if (level >= 5 || Math.random() < 0.5) {
							list.sort(function (a, b) { return b._id.length - a._id.length; });
						}

						if (list[0]._id.length < 8 && my.game.turnTime >= 2300) {
							for (i in list) {
								w = list[i]._id.charAt(isRev ? 0 : (list[i]._id.length - 1));
								if (!ended.hasOwnProperty(w)) ended[w] = [];
								ended[w].push(list[i]);
							}
							getWishList(Object.keys(ended)).then(function (key) {
								var v = ended[key];

								if (!v) denied();
								else pickList(v);
							});
						} else {
							pickList(list);
						}
					}
				} else {
					pickList(list);
				}
			}
		} else {
			denied();
		}
	});

	function denied() {
		text = isRev ? `T.T ...${my.game.char}` : `${my.game.char}... T.T`;
		after();
	}
	function pickList(list) {
		if (list) do {
			if (!(w = list.shift())) {
				break;
			}
		} while (
			w._id.length > ROBOT_LENGTH_LIMIT[level] ||
			robot._done.includes(w._id) ||
			(my.game.chain && my.game.chain.indexOf(w._id) != -1) ||
			(my.opts.manner && w._id.length < 2)
		);
		if (w) {
			text = w._id;
			delay += 500 * ROBOT_THINK_COEF[level] * Math.random() / Math.log(1.1 + w.hit);
			after();
		} else {
			denied();
		}
	}
	function after() {
		delay += text.length * ROBOT_TYPE_COEF[level];
		robot._done.push(text);
		scheduleTurn(delay);
	}
	function scheduleTurn(turnDelay) {
		clearTimeout(my.game.robotTimer);
		my.game.robotTimer = setTimeout(function () {
			if (!my.game || !my.game.seq ||
				my.game.round !== round ||
				my.game.turn !== turn ||
				my.game.seq[turn] !== robot ||
				my.game.late) return;

			my.turnRobot(robot, text);
		}, turnDelay);
	}
	function getWishList(list) {
		var R = new Lizard.Tail();
		var wz = [];
		var res;

		for (i in list) wz.push(getWish(list[i]));
		Lizard.all(wz).then(function ($res) {
			if (!my.game.chain) return;
			$res.sort(function (a, b) { return a.length - b.length; });

			if (my.opts.manner || !my.game.chain.length) {
				while (res = $res.shift()) if (res.length) break;
			} else res = $res.shift();
			R.go(res ? res.char : null);
		});
		return R;
	}
	function getWish(char) {
		var R = new Lizard.Tail();

		my.getWordTable().find(['_id', new RegExp(isRev ? `.${char}$` : `^${char}.`)]).limit(10).on(function ($res) {
			R.go({ char: char, length: $res.length });
		});
		return R;
	}
};
function getMission(l) {
	var arr = (l == "ko") ? Const.MISSION_ko : Const.MISSION_en;

	if (!arr) return "-";
	return arr[Math.floor(Math.random() * arr.length)];
}
function getAuto(char, subc, type) {
	/* type
		0 ������ �ܾ� �ϳ�
		1 ���� ����
		2 �ܾ� ���
		3 �̋� ���� ���
	*/
	var my = this;
	var R = new Lizard.Tail();
	var gameType = Const.GAME_TYPE[my.mode];
	if (gameType === "KMH") gameType = "KSH";
	var adv, adc;
	var key = gameType + "_" + keyByOptions(my.opts);
	var MAN = DB.kkutu_manner[my.rule.lang];

	adc = char + (subc ? ("|" + subc) : "");
	adv = getPattern(gameType, adc, my.game.wordLength);
	if (!char) {
		console.log(`Undefined char detected! key=${key} type=${type} adc=${adc}`);
	}
	produce();

	function produce() {
		var aqs = getWordQuery.call(my, adv);
		var aft;
		var lst;

		switch (type) {
			case 0:
			default:
				aft = function ($md) {
					R.go($md[Math.floor(Math.random() * $md.length)]);
				};
				break;
			case 1:
				aft = function ($md) {
					R.go($md.length ? true : false);
				};
				break;
			case 2:
				aft = function ($md) {
					R.go($md);
				};
				break;
		}

		my.getWordTable().find.apply(this, aqs).limit(2000).on(function ($md) {
			var filteredList = $md;
			if (my.game.chain) {
				if (Array.isArray(my.game.chain)) {
					filteredList = filteredList.filter(function (item) { return !my.game.chain.includes(item._id); });
				} else if (typeof my.game.chain === 'object') {
					var chainArray = Object.keys(my.game.chain).length > 0 && Array.isArray(Object.values(my.game.chain)[0])
						? (my.game.chain[my.rule.lang] || []).concat.apply([], Object.values(my.game.chain))
						: [];
					filteredList = filteredList.filter(function (item) { return chainArray.indexOf(item._id) === -1; });
				}
			}
			if (my.opts.dodoli) {
				filteredList = filteredList.filter(function (item) {
					var w = item._id;
					return w.length < 2 || w.charAt(0) !== w.charAt(w.length - 1);
				});
			}
			if (my.opts.manner) {
				filteredList = filteredList.filter(function (item) {
					return item._id.length >= 2;
				});
			}

			aft(filteredList);
		});
	}
	return R;
}
function getPattern(gameType, adc, wordLength) {
	switch (gameType) {
		case 'EKT':
		case 'KKK': return `^(${adc})..`;
		case 'KSH':
		case 'KMH':
		case 'KRH': return `^(${adc}).`;
		case 'ESH': return `^(${adc})...`;
		case 'KKT': return `^(${adc}).{${wordLength - 1}}$`;
		case 'KAT': return `^.{${wordLength - 1}}(${adc})$`;
		case 'KAP': return `.(${adc})$`;
	}
}
function getWordQuery(pattern) {
	var my = this;
	var aqs = [['_id', new RegExp(pattern)]];

	if (!my.opts.injeong) aqs.push(['flag', { '$nand': Const.KOR_FLAG.INJEONG }]);
	if (my.rule.lang == "ko") {
		if (my.opts.loanword) aqs.push(['flag', { '$nand': Const.KOR_FLAG.LOANWORD }]);
		if (my.opts.strict) aqs.push(['type', Const.KOR_STRICT], ['flag', { $lte: 3 }]);
		else if (hasPosPick(my.opts)) aqs.push(['type', Const.getPosRegex(my.opts.pospick)]);
		else if (!my.opts.moreword && !(my.opts.pospick && my.opts.pospick.length)) aqs.push(['type', Const.KOR_GROUP]);
	} else {
		aqs.push(['_id', Const.ENG_ID]);
	}
	return aqs;
}
function hasPosPick(opts) {
	return !!opts.pospick && opts.pospick.length > 0 && opts.pospick.length < Object.keys(Const.KO_POS).length;
}
function getNextChars(text) {
	var my = this;
	var half;

	switch (Const.GAME_TYPE[my.mode]) {
		case 'KRH': return text.split('');
		case 'KMH':
			half = text.length / 2;
			return (text.length % 2) ? [text.charAt(half - 0.5)] : [text.charAt(half - 1), text.charAt(half)];
		default: return [getChar.call(my, text)];
	}
}
function isLoopWord(text, char) {
	var my = this;
	var gameType = Const.GAME_TYPE[my.mode];
	var start = (gameType == "KAP" || gameType == "KAT") ? text.slice(-1) : text.slice(0, char.length);

	return getNextChars.call(my, text).every(function (c) { return c == char || c == start; });
}
function checkContinuable(text, char, subChar) {
	var my = this;
	var R = new Lizard.Tail();
	var used = {};
	var maxUse = my.opts.return ? 5 : 1;
	var wordLength = (my.connRule === 'sami') ? 5 - my.game.wordLength : my.game.wordLength;
	var pattern = getPattern(Const.GAME_TYPE[my.mode], char + (subChar ? ("|" + subChar) : ""), wordLength);
	var table = my.getWordTable();

	if (my.opts.safe) my.game.chain.concat(text).forEach(function (w) {
		used[w] = (used[w] || 0) + 1;
	});
	table.find.apply(table, getWordQuery.call(my, pattern)).limit(['_id', true]).limit(2000).on(function ($md) {
		R.go($md.some(function (item) {
			var w = item._id;

			if (used.hasOwnProperty(w) && used[w] >= maxUse) return false;
			if (my.opts.dodoli && w.charAt(0) === w.charAt(w.length - 1)) return false;
			return !isLoopWord.call(my, w, char);
		}));
	});
	return R;
}
function keyByOptions(opts) {
	var arr = [];

	if (opts.moreword) arr.push('M');
	if (opts.injeong) arr.push('X');
	if (opts.loanword) arr.push('L');
	if (opts.strict) arr.push('S');
	return arr.join('');
}
function shuffle(arr) {
	var i, r = [];

	for (i in arr) r.push(arr[i]);
	r.sort(function (a, b) { return Math.random() - 0.5; });

	return r;
}
function getChar(text) {
	var my = this;

	switch (Const.GAME_TYPE[my.mode]) {
		case 'EKT': return text.slice(text.length - 3);
		case 'KKK': return text.slice(text.length - 2);
		case 'ESH':
		case 'KKT':
		case 'KSH': return text.slice(-1);
		case 'KAT':
		case 'KAP': return text.charAt(0);
		case 'KMH': return (text.length % 2) ? text.charAt((text.length - 1) / 2) : text.charAt(((text.length - 1) / 2) + (Math.random() < 0.5 ? 0.5 : -0.5));
		case 'KRH': return text.charAt(Math.floor(Math.random() * text.length));
	}
};
function getSubChar(char) {
	var my = this;
	var r;
	var c = char.charCodeAt();
	var k;
	var ca, cb, cc;

	switch (Const.GAME_TYPE[my.mode]) {
		case "EKT":
			if (char.length > 2) r = char.slice(1);
			break;
		case "KMT":
			if (char.length > 2) {
				r = char.slice(1);
			}
			break;
		case "KKT": case "KSH": case "KAP": case "KMH": case "KRH": case "KAT":
			if (my.opts.dueum) break;

			k = c - 0xAC00;
			if (k < 0 || k > 11171) break;
			ca = [Math.floor(k / 28 / 21), Math.floor(k / 28) % 21, k % 28];
			cb = [ca[0] + 0x1100, ca[1] + 0x1161, ca[2] + 0x11A7];
			cc = false;
			if (cb[0] == 4357) { // ������ ��, ��
				cc = true;
				if (RIEUL_TO_NIEUN.includes(cb[1])) cb[0] = 4354;
				else if (RIEUL_TO_IEUNG.includes(cb[1])) cb[0] = 4363;
				else cc = false;
			} else if (cb[0] == 4354) { // ������ ��
				if (NIEUN_TO_IEUNG.indexOf(cb[1]) != -1) {
					cb[0] = 4363;
					cc = true;
				}
			}
			if (cc) {
				cb[0] -= 0x1100; cb[1] -= 0x1161; cb[2] -= 0x11A7;
				r = String.fromCharCode(((cb[0] * 21) + cb[1]) * 28 + cb[2] + 0xAC00);
			}
			break;
		case "ESH": default:
			break;
	}
	return r;
}