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

var Lizard = require('../../sub/lizard');
var DB;
var DIC;

var ROBOT_CATCH_RATE = [0.05, 0.1, 0.3, 0.5, 0.7, 1];
var ROBOT_TYPE_COEF = [2000, 1200, 800, 300, 100, 0];
var ROBOT_THINK_COEF = [6000, 4500, 3000, 2000, 1200, 600];
var FAST_TIME = 10000;

exports.init = function (_DB, _DIC) {
	DB = _DB;
	DIC = _DIC;
};

exports.getTitle = function () {
	var R = new Lizard.Tail();
	var my = this;

	my.game.done = [];
	setTimeout(function () {
		R.go("①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳");
	}, 500);
	return R;
};

exports.roundReady = function () {
	var my = this;
	var q;

	clearTimeout(my.game.qTimer);
	clearTimeout(my.game._pqTimer);

	my.game.winner = [];
	my.game.giveup = [];
	my.game.primary = 0;
	my.game.question = null;
	my.game.answer = null;
	my.game.round++;
	my.game.roundTime = my.time * 1000;
	my.game.hum = my.game.seq ? my.game.seq.length : 1;

	if (my.game.round > my.round) {
		my.roundEnd();
		return;
	}
	if (!Array.isArray(my.game.done)) my.game.done = [];
	do {
		q = makeQuestion();
	} while (my.game.done.indexOf(q.question) != -1);
	my.game.done.push(q.question);

	my.game.late = false;
	my.game.question = q.question;
	my.game.answer = q.answer;
	my.byMaster('roundReady', {
		round: my.game.round
	}, true);
	my.game._pqTimer = setTimeout(function () {
		exports.turnStart.call(my);
	}, 2400);
};

exports.turnStart = function () {
	var my = this;
	var i;

	if (!my.game.question) return;
	my.game.roundAt = (new Date()).getTime();
	my.game.primary = 0;
	clearTimeout(my.game.qTimer);
	my.game.qTimer = setTimeout(function () { exports.turnEnd.call(my); }, my.game.roundTime);
	my.byMaster('turnStart', {
		question: my.game.question,
		roundTime: my.game.roundTime
	}, true);
	for (i in my.game.robots) {
		my.readyRobot(my.game.robots[i]);
	}
};

exports.turnEnd = function () {
	var my = this;
	var i;

	if (my.game.question) {
		my.game.late = true;
		my.byMaster('turnEnd', {
			answer: my.game.answer
		});
	}
	clearTimeout(my.game._pqTimer);
	clearTimeout(my.game.qTimer);
	for (i in my.game.robots) {
		if (my.game.robots[i]) clearTimeout(my.game.robots[i]._timer);
	}
	clearTimeout(my.game._rrt);
	my.game._rrt = setTimeout(function () {
		exports.roundReady.call(my);
	}, 2500);
};

exports.submit = function (client, text) {
	var my = this;
	var score, t, i, robot;
	var now = (new Date()).getTime();
	var play = (my.game.seq ? my.game.seq.includes(client.id) : false) || client.robot;
	var gu = my.game.giveup ? my.game.giveup.includes(client.id) : false;

	if (!my.game.winner) return;

	if (my.game.winner.indexOf(client.id) == -1 && !my.game.late && checkAnswer(text, my.game.answer) && play && !gu) {
		t = now - my.game.roundAt;
		if (my.game.primary == 0) if (my.game.roundTime - t > FAST_TIME) {
			clearTimeout(my.game.qTimer);
			my.game.qTimer = setTimeout(function () { exports.turnEnd.call(my); }, FAST_TIME);
			for (i in my.game.robots) {
				robot = my.game.robots[i];
				if (robot == client || my.game.winner.indexOf(robot.id) != -1) continue;
				if (robot._delay > t + FAST_TIME) clearTimeout(robot._timer);
			}
		}
		score = my.getScore(text, t);
		my.game.primary++;
		my.game.winner.push(client.id);
		client.game.score += score;
		client.publish('turnEnd', {
			target: client.id,
			ok: true,
			value: my.game.answer,
			score: score,
			bonus: 0,
			totalScore: client.game.score
		}, true);
	} else if (play && !gu && (text == "gg" || text == "ㅈㅈ")) {
		my.game.giveup.push(client.id);
		client.publish('turnEnd', {
			target: client.id,
			giveup: true
		}, true);
	} else {
		client.chat(text);
	}
	if (play) if (my.game.primary + my.game.giveup.length >= my.game.seq.length) {
		clearTimeout(my.game.qTimer);
		my.turnEnd();
	}
};

exports.getScore = function (text, delay) {
	var my = this;
	var rank = my.game.hum - my.game.primary + 3;
	var tr = Math.max(0, 1 - delay / my.game.roundTime);
	var score = 6 * Math.pow(rank, 1.4) * (0.5 + 0.5 * tr);

	return Math.round(score * 0.3 * Math.log(1.6));
};

exports.readyRobot = function (robot) {
	var my = this;
	var level = robot.level;
	var delay;

	clearTimeout(robot._timer);
	robot._delay = 99999999;
	if (!my.game.answer) return;
	if (Math.random() >= ROBOT_CATCH_RATE[level] * 2) return;
	delay = ROBOT_THINK_COEF[level] * (0.7 + Math.random() * 0.6)
		+ my.game.answer.length * ROBOT_TYPE_COEF[level] * 0.5
		+ Math.floor(Math.random() * 90) + 10;
	if (delay >= my.game.roundTime) return;
	robot._delay = delay;
	robot._timer = setTimeout(function () {
		if (my.turnRobot) my.turnRobot(robot, my.game.answer);
	}, delay);
};

exports.maskChat = function (text) {
	var my = this;

	if (!my.game.primary || !my.game.answer) return text;
	return text.replace(/\d+/g, function (num) {
		return num == my.game.answer ? new Array(num.length + 1).join("○") : num;
	});
};

function makeQuestion() {
	var op = Math.floor(Math.random() * 4);
	var a, b, c;

	switch (op) {
		case 0:
			a = randInt(0, 19);
			b = randInt(0, 19);
			c = a + b;
			return { question: a + " + " + b + " = ?", answer: String(c) };
		case 1:
			a = randInt(0, 19);
			b = randInt(0, a);
			c = a - b;
			return { question: a + " − " + b + " = ?", answer: String(c) };
		case 2:
			a = randInt(0, 19);
			b = randInt(0, 19);
			c = a * b;
			return { question: a + " × " + b + " = ?", answer: String(c) };
		default:
			b = randInt(1, 19);
			c = randInt(0, Math.floor(19 / b));
			a = b * c;
			return { question: a + " ÷ " + b + " = ?", answer: String(c) };
	}
}
function randInt(min, max) {
	return min + Math.floor(Math.random() * (max - min + 1));
}
function checkAnswer(input, answer) {
	if (!input || !answer) return false;
	return String(input).replace(/\s/g, "") === answer;
}
