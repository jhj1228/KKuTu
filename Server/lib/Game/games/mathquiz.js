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

var LIST_LENGTH = 200;
var REST_TIME = 10000;
var BASE_SCORE = 5;
var ROBOT_ACCURACY = [0.6, 0.7, 0.8, 0.88, 0.94, 0.98];
var ROBOT_THINK_COEF = [7000, 5000, 3500, 2500, 1700, 1100];
var ROBOT_TYPE_COEF = [1000, 600, 400, 150, 50, 0];

function traverse(func) {
	var my = this;
	var i, o;

	for (i in my.game.seq) {
		if (!(o = DIC[my.game.seq[i]] || my.game.seq[i])) continue;
		if (!o.game) continue;
		func(o);
	}
}
exports.init = function (_DB, _DIC) {
	DB = _DB;
	DIC = _DIC;
};
exports.getTitle = function () {
	var R = new Lizard.Tail();

	setTimeout(function () {
		R.go("①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳");
	}, 500);
	return R;
};
exports.roundReady = function () {
	var my = this;

	clearTimeout(my.game.qTimer);
	clearTimeout(my.game._rrt);
	my.game.round++;
	my.game.roundTime = my.time * 1000;
	if (my.game.round > my.round) {
		my.roundEnd();
		return;
	}
	my.game.qlist = makeList();
	my.byMaster('roundReady', { round: my.game.round }, true);
	my.game._rrt = setTimeout(my.turnStart, 2400);
};
exports.turnStart = function () {
	var my = this;
	var i;

	my.game.late = false;
	traverse.call(my, function (o) {
		o.game.index = 0;
		o.game.solved = 0;
	});
	clearTimeout(my.game.qTimer);
	my.game.qTimer = setTimeout(my.turnEnd, my.game.roundTime);
	my.byMaster('turnStart', {
		list: my.game.qlist.map(function (q) { return q.question; }),
		roundTime: my.game.roundTime
	}, true);
	for (i in my.game.robots) {
		my.readyRobot(my.game.robots[i]);
	}
};
exports.turnEnd = function () {
	var my = this;
	var solved = {};
	var i;

	my.game.late = true;
	for (i in my.game.robots) clearTimeout(my.game.robots[i]._timer);
	traverse.call(my, function (o) {
		solved[o.id] = o.game.solved || 0;
	});
	my.byMaster('turnEnd', {
		ok: false,
		solved: solved
	});
	clearTimeout(my.game._rrt);
	my.game._rrt = setTimeout(my.roundReady, (my.game.round == my.round) ? 3000 : REST_TIME);
};
exports.submit = function (client, text) {
	var my = this;
	var input = String(text).replace(/\s/g, "");
	var q, score;

	if (!client.game) return;
	if (my.game.late || !my.game.qlist || !my.game.seq || !my.game.seq.includes(client.robot ? client : client.id) || !/^-?\d+$/.test(input)) {
		client.chat(text);
		return;
	}
	q = my.game.qlist[client.game.index];
	score = my.getScore(q);
	client.game.index = (client.game.index + 1) % my.game.qlist.length;
	if (input === q.answer) {
		client.game.solved++;
		client.game.score += score;
		client.publish('turnEnd', {
			target: client.id,
			ok: true,
			value: q.answer,
			mean: q.question.replace(" = ?", ""),
			score: score
		}, true);
	} else {
		score = my.opts.survival ? -Math.min(client.game.score, score) : 0;
		client.game.score += score;
		client.publish('turnEnd', {
			target: client.id,
			error: true,
			score: score
		}, true);
	}
	if (client.robot) my.readyRobot(client);
};
exports.getScore = function (q) {
	return Math.round(BASE_SCORE + q.difficulty);
};
exports.readyRobot = function (robot) {
	var my = this;
	var level = robot.level;
	var q, answer, delay;

	clearTimeout(robot._timer);
	if (my.game.late || !my.game.qlist) return;
	q = my.game.qlist[robot.game.index];
	answer = (Math.random() < ROBOT_ACCURACY[level]) ? q.answer : String(Number(q.answer) + 1);
	delay = ROBOT_THINK_COEF[level] * (0.7 + Math.random() * 0.6) + answer.length * ROBOT_TYPE_COEF[level];
	robot._timer = setTimeout(function () {
		if (!my.game.late) my.turnRobot(robot, answer);
	}, delay);
};

function makeList() {
	var list = [];
	var q;

	while (list.length < LIST_LENGTH) {
		q = makeQuestion();
		if (list.length && list[list.length - 1].question == q.question) continue;
		list.push(q);
	}
	return list;
}
function makeQuestion() {
	var op = ['+', '-', '×', '÷'][Math.floor(Math.random() * 4)];
	var a, b, c, d;

	switch (op) {
		case '+':
			a = randInt(0, 19);
			b = randInt(0, 19);
			c = a + b;
			d = getSumDifficulty(a, b);
			break;
		case '-':
			a = randInt(0, 19);
			b = randInt(0, a);
			c = a - b;
			d = getSumDifficulty(b, c);
			break;
		case '×':
			a = randInt(2, 9);
			b = randInt(2, 9);
			c = a * b;
			d = getProductDifficulty(a, b);
			break;
		default:
			b = randInt(2, 9);
			c = randInt(2, 9);
			a = b * c;
			d = getProductDifficulty(b, c) + 1;
	}
	return { question: a + " " + op + " " + b + " = ?", answer: String(c), difficulty: d };
}
function getSumDifficulty(x, y) {
	return Math.min(x, y) * 0.4 + ((x % 10 + y % 10 >= 10) ? 3 : 0);
}
function getProductDifficulty(x, y) {
	return (x - 1) * (y - 1) / 64 * 9;
}
function randInt(min, max) {
	return min + Math.floor(Math.random() * (max - min + 1));
}
