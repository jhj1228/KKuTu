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
var TYL = require('./typing_const');
var Lizard = require('../../sub/lizard');
var JLog = require('../../sub/jjlog');
var DB;
var DIC;

var LIST_LENGTH = 200;
var DOUBLE_VOWELS = [9, 10, 11, 14, 15, 16, 19];
var DOUBLE_TAILS = [3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 18];

function traverse(func) {
	var my = this;
	var i, o;

	for (i in my.game.seq) {
		if (!(o = DIC[my.game.seq[i]])) continue;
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
	var my = this;
	var i, j;
	my.game.theme = my.opts.injpick[Math.floor(Math.random() * my.opts.injpick.length)];

	if (my.opts.proverb) pick(TYL.PROVERBS[my.rule.lang]);
	else {
		switch (Const.GAME_TYPE[my.mode]) {
			case "KTT":
				getAuto.call(my, my.game.theme).then(function (list) {
					if (list.length) pick(list, true);
				});
				break;
			default:
				var lenRegex = my.opts.unlimited ? /^.{2,}$/ : /^.{2,5}$/;

				my.getWordTable().find(['_id', lenRegex], ['hit', { $gte: 1 }]).limit(416).on(function ($res) {
					pick($res, true);
				});
				break;
		}
	}
	function pick(list, asID) {
		var data = [];
		var len = list.length;
		var arr;

		my.game.prevMeans = my.game.means || {};
		my.game.means = {};
		if (asID) list.forEach(function (item) {
			if (item && item._id) my.game.means[item._id] = { mean: item.mean || "", theme: item.theme || "", type: item.type || "" };
		});
		for (i = 0; i < my.round; i++) {
			arr = [];
			for (j = 0; j < LIST_LENGTH; j++) {
				arr.push(asID ? list[Math.floor(Math.random() * len)]._id : list[Math.floor(Math.random() * len)]);
			}
			data.push(arr);
		}
		my.game.lists = data;
		R.go("①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳");
	}
	traverse.call(my, function (o) {
		o.game.spl = 0;
	});
	return R;
};
exports.roundReady = function () {
	var my = this;
	var scores = {};
	var temp;
	if (!my.game.lists) return;

	my.game.round++;
	my.game.roundTime = my.time * 1000;
	if (my.game.round <= my.round) {
		my.game.clist = my.game.lists.shift();
		my.getTitle().then(function () {
			my.byMaster('roundReady', {
				round: my.game.round,
				list: my.game.clist
			}, true);
			setTimeout(my.turnStart, 2400);
		});
	} else {
		traverse.call(my, function (o) {
			temp = Math.round(o.game.spl / my.round);
			if (temp < 0) temp = 0;
			scores[o.id] = temp;
		});
		my.roundEnd({ scores: scores });
	}
};
exports.turnStart = function () {
	var my = this;

	my.game.late = false;

	traverse.call(my, function (o) {
		o.game.miss = 0;
		o.game.index = 0;
		o.game.semi = 0;
	});
	my.game.qTimer = setTimeout(my.turnEnd, my.game.roundTime);
	my.byMaster('turnStart', { roundTime: my.game.roundTime }, true);
};
exports.turnEnd = function () {
	var my = this;
	var spl = {};
	var sv;

	my.game.late = true;
	traverse.call(my, function (o) {
		sv = (o.game.semi + o.game.index - o.game.miss) / my.time * 60;
		if (sv < 0) sv = 0;
		spl[o.id] = Math.round(sv);
		o.game.spl += sv;
	});
	my.byMaster('turnEnd', {
		ok: false,
		speed: spl
	});
	my.game._rrt = setTimeout(my.roundReady, (my.game.round == my.round) ? 3000 : 10000);
};
exports.submit = function (client, text) {
	var my = this;
	var score;

	if (!client.game) return;

	text = text.trim();

	if (my.game.clist[client.game.index] == text) {
		var info = (my.game.means && my.game.means[text]) || (my.game.prevMeans && my.game.prevMeans[text]) || {};

		score = my.getScore(text);

		client.game.semi += score;
		client.game.score += score;
		client.publish('turnEnd', {
			cs: client.game.score,
			target: client.id,
			ok: true,
			value: text,
			mean: info.mean,
			theme: info.theme,
			wc: info.type,
			score: score
		}, true);
	} else {
		client.game.miss++;
		score = my.opts.survival ? -Math.min(client.game.score, my.getScore(my.game.clist[client.game.index] || "")) : 0;
		client.game.score += score;

		client.publish('turnEnd', {
			cs: client.game.score,
			target: client.id,
			error: true,
			score: score
		}, true);
	}

	if (!my.game.clist[++client.game.index]) client.game.index = 0;
};
exports.getScore = function (text) {
	var my = this;
	var i, len = text.length;
	var r = 0, s, t;

	switch (my.rule.lang) {
		case 'ko':
			for (i = 0; i < len; i++) {
				s = text.charCodeAt(i);
				if (s < 44032) {
					r++;
				} else {
					t = (s - 44032) % 28;
					r += t ? 3 : 2;
					if (DOUBLE_VOWELS.includes(Math.floor(((text.charCodeAt(i) - 44032) % 588) / 28))) r++;
					if (DOUBLE_TAILS.includes(t)) r++;
				}
			}
			return r;
		case 'en': return len;
		default: return r;
	}
};
function toRegex(theme) {
	return new RegExp(`(^|,)${theme}($|,)`);
}
function getAuto(theme) {
	var my = this;
	var R = new Lizard.Tail();

	var aqs = [['theme', toRegex(theme)]];
	var aft;
	var raiser;
	var lst = false;

	if (!my.opts.unlimited) {
		aqs.push(['_id', /^.{2,5}$/]);
	}

	if (my.game.chain) aqs.push(['_id', { '$nin': my.game.chain }]);
	raiser = my.getWordTable().find.apply(this, aqs);
	aft = function ($md) {
		R.go($md);
	};
	raiser.on(aft);

	return R;
}