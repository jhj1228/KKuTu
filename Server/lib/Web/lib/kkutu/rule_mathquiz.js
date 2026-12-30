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

$lib.Mathquiz = {};

$lib.Mathquiz.roundReady = function (data) {
	var tv = L['modeKMQ'];

	clearBoard();
	$data._round = data.round;
	$data._roundTime = $data.room.time * 1000;
	$data._fastTime = 10000;
	$data._list = null;
	$data._listIndex = 0;
	$data.chain = 0;
	$stage.game.display.html(tv);
	$stage.game.chain.show().html($data.chain);
	$(".jjo-turn-time .graph-bar")
		.width("100%")
		.html(tv)
		.css('text-align', "center");
	drawRound(data.round);
	playSound('round_start');
	clearInterval($data._tTime);
};
$lib.Mathquiz.turnStart = function (data) {
	if (!$data._spectate) {
		$data._list = data.list;
		$data._listIndex = 0;
		drawQuestion();
		$stage.game.here.show();
		if (mobile) $stage.game.hereText.val("").focus();
		else $stage.talk.val("").focus();
	}
	clearInterval($data._tTime);
	$data._roundTime = data.roundTime;
	$data._tTime = addInterval(turnGoing, TICK);
	playBGM('jaqwi');
};
function drawQuestion() {
	var list = $data._list;

	if (!list) return;
	$stage.game.display.html($("<label>").css('color', "#FFFF44").text(list[$data._listIndex % list.length]));
	$stage.game.chain.html($data.chain);
	$stage.game.turnBar.text(list[($data._listIndex + 1) % list.length]);
}
$lib.Mathquiz.turnGoing = function () {
	var $rtb = $stage.game.roundBar;
	var bRate;
	var tt;

	if (!$data.room || !$data.room.gaming) clearInterval($data._tTime);
	$data._roundTime -= TICK;

	tt = $data._spectate ? L['stat_spectate'] : ($data._roundTime * 0.001).toFixed(1) + L['SECOND'];
	$rtb
		.width($data._roundTime / $data.room.time * 0.1 + "%")
		.html(tt);

	if (!$rtb.hasClass("round-extreme")) if ($data._roundTime <= $data._fastTime) {
		if ($data.bgm) {
			bRate = $data.bgm.currentTime / $data.bgm.duration;
			if ($data.bgm.paused) stopBGM();
			else playBGM('jaqwiF');
			$data.bgm.currentTime = $data.bgm.duration * bRate;
		}
		$rtb.addClass("round-extreme");
	}
};

$lib.Mathquiz.turnEnd = function (id, data) {
	var $uc = $("#game-user-" + id);
	var $sc = $("<div>").addClass("deltaScore");

	if (data.ok || data.error) {
		if (id == $data.id) {
			$data._listIndex++;
			if (data.ok) {
				$data.chain++;
				pushHistory(data.value, data.mean);
			}
			drawQuestion();
			playSound(data.ok ? 'mission' : 'fail');
		} else if (data.ok && $data._spectate) {
			playSound('mission');
		}
		if (data.score) {
			if (data.ok) $sc.html("+" + data.score);
			else $sc.html(data.score).addClass("lost");
			addScore(id, data.score);
			drawObtainedScore($uc, $sc);
			updateScore(id, getScore(id));
		}
	} else {
		clearInterval($data._tTime);
		$stage.game.here.hide();
		stopBGM();
		playSound('horr');
		addTimeout(drawSolved, 1000, data.solved);
		if ($data._round < $data.room.round) restGoing(10);
	}
};
function drawSolved(table) {
	var i;

	for (i in table) {
		$("#game-user-" + i + " .game-user-score").empty()
			.append($("<div>").css({ 'float': "none", 'color': "#4444FF", 'text-align': "center" }).html(table[i] + "<label style='font-size: 11px;'>" + L['mathSolved'] + "</label>"));
	}
}
