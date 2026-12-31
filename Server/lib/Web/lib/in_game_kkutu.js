/**
Rule the words! KKuTu Online
Copyright (C) 2017 JJoriping(op@jjo.kr)

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program. If not, see <http://www.gnu.org/licenses/>.
*/
(function(){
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

var MODE;
var BEAT = [null,
	"10000000",
	"10001000",
	"10010010",
	"10011010",
	"11011010",
	"11011110",
	"11011111",
	"11111111"
];
var NULL_USER = {
	profile: { title: L['null'] },
	data: { score: 0 }
};
var MOREMI_PART;
var AVAIL_EQUIP;
var RULE;
var OPTIONS;
var MAX_LEVEL = 450;
var TICK = 30;
var EXP = [];
var BAD = new RegExp(["느으*[^가-힣]*금마?", "니[^가-힣]*(엄|앰|엠)", "(ㅄ|ㅅㅂ|ㅂㅅ)", "미친(년|놈)?", "(병|븅|빙)[^가-힣]*신", "보[^가-힣]*지", "(새|섀|쌔|썌)[^가-힣]*(기|끼)", "섹[^가-힣]*스", "(시|씨|쉬|쒸)이*입?[^가-힣]*(발|빨|벌|뻘|팔|펄)", "십[^가-힣]*새", "씹", "(애|에)[^가-힣]*미", "자[^가-힣]*지", "존[^가-힣]*나", "좆|죶", "지랄", "창[^가-힣]*(녀|년|놈)", "fuck", "sex"].join('|'), "g");

var ws, rws;
var $stage;
var $sound = {};
var $_sound = {}; // 현재 재생 중인 것들
var $data = {};
var $lib = { Classic: {}, Jaqwi: {}, Crossword: {}, Typing: {}, Hunmin: {}, Daneo: {}, Sock: {}, Moqwi: {}, All: {}, Speedquiz: {}, PictureQuiz: {}, Scramble: {}, Wordstack: {}, Chainbattle: {}, Venezia: {}, Mathquiz: {} };
var $rec;
var mobile;

var audioContext = window.hasOwnProperty("AudioContext") ? (new AudioContext()) : false;
var _WebSocket = window['WebSocket'];
var _setInterval = setInterval;
var _setTimeout = setTimeout;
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

(function () {
	var raf = 0;

	if (!window.requestAnimationFrame || !$.fx) return;
	function loop() {
		raf = 0;
		$.fx.tick();
		if ($.timers.length && !raf) raf = requestAnimationFrame(loop);
	}
	$.fx.start = function () {
		if (!raf) raf = requestAnimationFrame(loop);
	};
	$.fx.stop = function () {
		if (raf) cancelAnimationFrame(raf);
		raf = 0;
	};
})();

(function () {
	var origWidth = $.fn.width;

	function toPercent(el, v) {
		var pw = el.parentNode ? el.parentNode.clientWidth : 0;

		if (typeof v == "string" && v.slice(-1) == "%") return parseFloat(v);
		v = parseFloat(v);
		if (isNaN(v)) return null;
		return pw ? v / pw * 100 : null;
	}
	$.fn.width = function (v) {
		if (!arguments.length || typeof v == "function") return origWidth.apply(this, arguments);
		this.each(function () {
			var now, next;

			if (!$(this).hasClass("graph-bar")) return origWidth.call($(this), v);
			now = this.style.width ? toPercent(this, this.style.width) : 0;
			next = toPercent(this, v);
			if (now === null || next === null || Math.abs(next - now) > 15) {
				this.style.transition = "none";
				origWidth.call($(this), v);
				void this.offsetWidth;
				this.style.transition = "";
			} else {
				origWidth.call($(this), v);
			}
		});
		return this;
	};
})();

$(document).ready(function () {
	var i;

	$data.PUBLIC = $("#PUBLIC").html() == "true";
	$data.URL = $("#URL").html();
	$data.NICKNAME_LIMIT = JSON.parse($("#NICKNAME_LIMIT").text());
	$data.NICKNAME_LIMIT.REGEX.unshift(null);
	$data.NICKNAME_LIMIT.REGEX = new (Function.prototype.bind.apply(RegExp, $data.NICKNAME_LIMIT.REGEX));
	$data.version = $("#version").html();
	$data.server = location.href.match(/\?.*server=(\d+)/)[1];
	$data.shop = {};
	$data._okg = 0;
	$data._playTime = 0;
	$data._kd = "";
	$data._timers = [];
	$data._obtain = [];
	$data._wblock = {};
	$data._shut = JSON.parse(localStorage.getItem('_shut') || '{}');
	$data.usersR = {};
	$data._sendQueue = [];
	EXP.push(getRequiredScore(1));
	for (i = 2; i < MAX_LEVEL; i++) {
		EXP.push(EXP[i - 2] + getRequiredScore(i));
	}
	EXP[MAX_LEVEL - 1] = Infinity;
	EXP.push(Infinity);
	$stage = {
		loading: $("#Loading"),
		lobby: {
			userListTitle: $(".UserListBox .product-title"),
			userList: $(".UserListBox .product-body"),
			roomListTitle: $(".RoomListBox .product-title"),
			roomList: $(".RoomListBox .product-body"),
			createBanner: $("<div>").addClass("rooms-item rooms-create").append($("<div>").html(L['newRoom']))
		},
		chat: $("#Chat"),
		chatLog: $("#chat-log-board"),
		talk: $("#Talk"),
		chatBtn: $("#ChatBtn"),
		menu: {
			help: $("#HelpBtn"),
			setting: $("#SettingBtn"),
			community: $("#CommunityBtn"),
			blacklist: $("#BlacklistBtn"),
			newRoom: $("#NewRoomBtn"),
			setRoom: $("#SetRoomBtn"),
			quickRoom: $("#QuickRoomBtn"),
			spectate: $("#SpectateBtn"),
			shop: $("#ShopBtn"),
			dict: $("#DictionaryBtn"),
			wordPlus: $("#WordPlusBtn"),
			invite: $("#InviteBtn"),
			practice: $("#PracticeBtn"),
			ready: $("#ReadyBtn"),
			start: $("#StartBtn"),
			exit: $("#ExitBtn"),
			notice: $("#NoticeBtn"),
			replay: $("#ReplayBtn"),
			roomRefresh: $("#RoomRefreshBtn"),
			leaderboard: $("#LeaderboardBtn")
		},
		dialog: {
			setting: $("#SettingDiag"),
			settingServer: $("#setting-server"),
			settingOK: $("#setting-ok"),
			settingReset: $("#setting-reset"),
			community: $("#CommunityDiag"),
			commFriends: $("#comm-friends"),
			commRequests: $("#comm-requests"),
			commRequestOpen: $("#comm-request-open"),
			commFriendAdd: $("#comm-friend-add"),
			friendRequest: $("#FriendRequestDiag"),
			blacklist: $("#BlacklistDiag"),
			blacklistItems: $("#blacklist-items"),
			room: $("#RoomDiag"),
			roomOK: $("#room-ok"),
			quick: $("#QuickDiag"),
			quickOK: $("#quick-ok"),
			result: $("#ResultDiag"),
			resultOK: $("#result-ok"),
			resultSave: $("#result-save"),
			practice: $("#PracticeDiag"),
			practiceOK: $("#practice-ok"),
			dict: $("#DictionaryDiag"),
			dictInjeong: $("#dict-injeong"),
			dictSearch: $("#dict-search"),
			wordPlus: $("#WordPlusDiag"),
			wordPlusOK: $("#wp-ok"),
			invite: $("#InviteDiag"),
			inviteList: $(".invite-board"),
			inviteRobot: $("#invite-robot"),
			roomInfo: $("#RoomInfoDiag"),
			roomInfoJoin: $("#room-info-join"),
			profile: $("#ProfileDiag"),
			profileShut: $("#profile-shut"),
			profileHandover: $("#profile-handover"),
			profileKick: $("#profile-kick"),
			profileLevel: $("#profile-level"),
			profileFriend: $("#profile-friend"),
			profileCopyId: $("#profile-copy-id"),
			profileDress: $("#profile-dress"),
			profileWhisper: $("#profile-whisper"),
			profileReport: $("#profile-report"),
			kickVote: $("#KickVoteDiag"),
			kickVoteY: $("#kick-vote-yes"),
			kickVoteN: $("#kick-vote-no"),
			purchase: $("#PurchaseDiag"),
			purchaseOK: $("#purchase-ok"),
			purchaseNO: $("#purchase-no"),
			replay: $("#ReplayDiag"),
			replayView: $("#replay-view"),
			leaderboard: $("#LeaderboardDiag"),
			lbTable: $("#ranking tbody"),
			lbPage: $("#lb-page"),
			lbNext: $("#lb-next"),
			lbMe: $("#lb-me"),
			lbPrev: $("#lb-prev"),
			dress: $("#DressDiag"),
			dressOK: $("#dress-ok"),
			wardrobe: $("#WardrobeDiag"),
			enhance: $("#EnhanceDiag"),
			wardrobeSave: $("#wardrobe-save"),
			charFactory: $("#CharFactoryDiag"),
			cfCompose: $("#cf-compose"),
			injPick: $("#InjPickDiag"),
			injPickAll: $("#injpick-all"),
			injPickNo: $("#injpick-no"),
			injPickOK: $("#injpick-ok"),
			speedquizPick: $("#SpeedquizPickDiag"),
			speedquizPickAll: $("#speedquizpick-all"),
			speedquizPickNo: $("#speedquizpick-no"),
			speedquizPickOK: $("#speedquizpick-ok"),
			chatLog: $("#ChatLogDiag"),
			obtain: $("#ObtainDiag"),
			obtainOK: $("#obtain-ok"),
			help: $("#HelpDiag"),
			report: $("#ReportDiag"),
			wordRequest: $("#WordRequestDiag"),
			reportOK: $("#report-ok"),
			alert: $("#AlertDiag"),
			alertText: $("#alert-text"),
			alertOK: $("#alert-ok"),
			alertCancel: $("#alert-cancel"),
		},
		box: {
			chat: $(".ChatBox"),
			userList: $(".UserListBox"),
			roomList: $(".RoomListBox"),
			shop: $(".ShopBox"),
			room: $(".RoomBox"),
			game: $(".GameBox"),
			me: $(".MeBox")
		},
		game: {
			display: $(".jjo-display"),
			hints: $(".GameBox .hints"),
			cwcmd: $(".GameBox .cwcmd"),
			pqcmd: $(".GameBox .pqcmd"),
			bb: $(".GameBox .bb"),
			items: $(".GameBox .items"),
			chain: $(".GameBox .chain"),
			round: $(".rounds"),
			here: $(".game-input").hide(),
			hereText: $("#game-input"),
			history: $(".history"),
			roundBar: $(".jjo-round-time .graph-bar"),
			turnBar: $(".jjo-turn-time .graph-bar")
		},
		yell: $("#Yell").hide(),
		balloons: $("#Balloons")
	};
	$("#room-filter-waiting, #room-filter-open").on('change', function () {
		updateRoomList(true);
	});
	$("#user-sort-level, #user-sort-nickname").on('change', function (e) {
		var isLevelSort = e.currentTarget.id === "user-sort-level" && e.currentTarget.checked;

		$("#user-sort-level").prop('checked', isLevelSort);
		$("#user-sort-nickname").prop('checked', !isLevelSort && e.currentTarget.checked);
		$("#sort-user").prop('checked', isLevelSort);
		saveLocalSettings();
		updateUserList(true);
	});
	if (_WebSocket == undefined) {
		loading(L['websocketUnsupport']);
		showAlert(L['websocketUnsupport']);
		return;
	}
	$data._soundList = [
		{ key: "k", value: "/media/kkutu/k.mp3" },
		{ key: "lobby", value: "/media/kkutu/LobbyBGM.mp3" },
		{ key: "original", value: "/media/kkutu/LobbyBGMOriginal.mp3" },
		{ key: "lobbyseol", value: "/media/kkutu/LobbySeolBGM.mp3" },
		{ key: "ending", value: "/media/kkutu/LobbyBGMending.mp3" },
		{ key: "inthepool", value: "/media/kkutu/LobbyINTHEPOOL.mp3" },
		{ key: "freedomdive", value: "/media/kkutu/freedomdive.mp3" },
		{ key: "enchanted", value: "/media/kkutu/LobbyEnchantedlove.mp3" },
		{ key: "jaqwi", value: "/media/kkutu/JaqwiBGM.mp3" },
		{ key: "jaqwiF", value: "/media/kkutu/JaqwiFastBGM.mp3" },
		{ key: "game_start", value: "/media/kkutu/game_start.mp3" },
		{ key: "round_start", value: "/media/kkutu/round_start.mp3" },
		{ key: "fail", value: "/media/kkutu/fail.mp3" },
		{ key: "timeout", value: "/media/kkutu/timeout.mp3" },
		{ key: "lvup", value: "/media/kkutu/lvup.mp3" },
		{ key: "Al", value: "/media/kkutu/Al.mp3" },
		{ key: "success", value: "/media/kkutu/success.mp3" },
		{ key: "missing", value: "/media/kkutu/missing.mp3" },
		{ key: "attack", value: "/media/kkutu/attack.mp3" },
		{ key: "defence", value: "/media/kkutu/defence.mp3" },
		{ key: "mission", value: "/media/kkutu/mission.mp3" },
		{ key: "kung", value: "/media/kkutu/kung.mp3" },
		{ key: "horr", value: "/media/kkutu/horr.mp3" },
	];
	for (i = 0; i <= 10; i++) $data._soundList.push(
		{ key: "T" + i, value: "/media/kkutu/T" + i + ".mp3" },
		{ key: "K" + i, value: "/media/kkutu/K" + i + ".mp3" },
		{ key: "As" + i, value: "/media/kkutu/As" + i + ".mp3" }
	);
	loadSounds($data._soundList, function () {
		processShop(connect);
	});
	delete $data._soundList;

	MOREMI_PART = $("#MOREMI_PART").html().split(',');
	AVAIL_EQUIP = $("#AVAIL_EQUIP").html().split(',');
	RULE = JSON.parse($("#RULE").html());
	OPTIONS = JSON.parse($("#OPTIONS").html());
	MODE = Object.keys(RULE);
	mobile = $("#mobile").html() == "true";
	if (mobile) TICK = 200;
	$data._timePercent = false ? function () {
		return $data._turnTime / $data.turnTime * 100 + "%";
	} : function () {
		var pos = $data._turnSound.audio ? $data._turnSound.audio.currentTime : (audioContext.currentTime - $data._turnSound.startedAt);

		return (100 - pos / $data.turnTime * 100000) + "%";
	};
	$data.setRoom = function (id, data) {
		var isLobby = getOnly() == "for-lobby";

		if (data == null) {
			delete $data.rooms[id];
			if (isLobby) $("#room-" + id).remove();
		} else {
			$data.rooms[id] = data;
			if (isLobby) {
				if (roomMatchesFilters(data)) {
					if (!$("#room-" + id).length) $stage.lobby.roomList.append($("<div>").attr('id', "room-" + id));
					$("#room-" + id).replaceWith(roomListBar(data));
				} else {
					$("#room-" + id).remove();
				}
			}
		}
		// updateRoomList();
	};
	$data.setUser = function (id, data) {
		var only = getOnly();
		var needed = only == "for-lobby" || only == "for-master";
		var $obj;

		if ($data._replay) {
			$rec.users[id] = data;
			return;
		}
		if (data == null) {
			delete $data.users[id];
			if (needed) $("#users-item-" + id + ",#invite-item-" + id).remove();
		} else {
			if (needed && !$data.users[id]) {
				$obj = userListBar(data, only == "for-master");

				if (only == "for-master") $stage.dialog.inviteList.append($obj);
				else $stage.lobby.userList.append($obj);
			}
			$data.users[id] = data;
			if (needed) {
				if ($obj) $("#" + $obj.attr('id')).replaceWith($obj);
				else $("#" + ((only == "for-lobby") ? "users-item-" : "invite-item") + id).replaceWith(userListBar(data, only == "for-master"));
			}
		}
	};

	// 객체 설정
	/*addTimeout(function(){
		$("#intro-start").hide();
		$("#intro").show();
	}, 1400);*/
	$(document).on('paste', function (e) {
		if ($data.room) if ($data.room.gaming) if (!$data.admin) {
			e.preventDefault();
			return false;
		}
	});
	$stage.talk.on('drop', function (e) {
		if ($data.room) if ($data.room.gaming) {
			e.preventDefault();
			return false;
		}
	});
	if (typeof loadLocalSettings === "function") {
		loadLocalSettings();
	}
	$(".dialog-head .dialog-title").on('mousedown', function (e) {
		var $pd = $(e.currentTarget).parents(".dialog");

		$(".dialog-front").removeClass("dialog-front");
		$pd.addClass("dialog-front");
		e.preventDefault();
		startDrag($pd, e.pageX, e.pageY);
	}).on('mouseup', function (e) {
		stopDrag();
	});
	// addInterval(checkInput, 1);
	$stage.chatBtn.on('click', function (e) {
		checkInput();

		var value = (mobile && $stage.game.here.is(':visible'))
			? $stage.game.hereText.val()
			: $stage.talk.val();
		if (!value) return;
		var o = { value: value.trim() };
		if (o.value[0] == "/") {
			o.cmd = o.value.split(" ");
			runCommand(o.cmd);
		} else {
			if ($stage.game.here.is(":visible") || $data._relay) {
				o.relay = true;
			}
			if ($data.venezia && $data.venezia.active) {
				$data.venezia.words.some(function (word) {
					if (word.text != o.value) return false;
					o.data = word.index;
					return true;
				});
			}
			send('talk', o);
		}
		if ($data._whisper) {
			$stage.talk.val("/e " + $data._whisper + " ");
			delete $data._whisper;
		} else {
			$stage.talk.val("");
		}
		$stage.game.hereText.val("");
	}).hotkey($stage.talk, 13).hotkey($stage.game.hereText, 13);
	$("#cw-q-input").on('keydown', function (e) {
		if (e.keyCode == 13) {
			var $target = $(e.currentTarget);
			var value = $target.val();
			var o = { relay: true, data: $data._sel, value: value };

			if (!value) return;
			send('talk', o);
			$target.val("");
		}
	}).on('focusout', function (e) {
		$(".cw-q-body").empty();
		$stage.game.cwcmd.css('opacity', 0);
	});
	$("#room-limit").on('change', function (e) {
		var $target = $(e.currentTarget);
		var value = $target.val();

		if (value < 2 || value > 8) {
			$target.css('color', "#FF4444");
		} else {
			$target.css('color', "");
		}
	});
	$("#room-round").on('change', function (e) {
		var $target = $(e.currentTarget);
		var value = $target.val();

		if (value < 1 || value > 20) {
			$target.css('color', "#FF4444");
		} else {
			$target.css('color', "");
		}
	});
	$stage.game.here.on('click', function (e) {
		mobile || $stage.talk.focus();
	});
	$stage.talk.on('keyup', function (e) {
		$stage.game.hereText.val($stage.talk.val());
	});
	$(window).on('beforeunload', function (e) {
		if ($data.room) return L['sureExit'];
	});
	function startDrag($diag, sx, sy) {
		var pos = $diag.position();
		var el = $diag[0];
		var nx = pos.left, ny = pos.top;
		var raf = 0;

		stopDrag();
		$("body").addClass("dialog-dragging");
		$(window).on('mousemove.kkutuDrag', function (e) {
			nx = pos.left + e.pageX - sx;
			ny = pos.top + e.pageY - sy;
			if (!raf) raf = requestAnimationFrame(function () {
				raf = 0;
				el.style.left = nx + "px";
				el.style.top = ny + "px";
			});
		}).on('mouseup.kkutuDrag blur.kkutuDrag', function () {
			stopDrag();
		});
		$data._dragRaf = function () { if (raf) cancelAnimationFrame(raf); raf = 0; el.style.left = nx + "px"; el.style.top = ny + "px"; };
	}
	function stopDrag($diag) {
		$(window).off('.kkutuDrag');
		$("body").removeClass("dialog-dragging");
		if ($data._dragRaf) {
			$data._dragRaf();
			delete $data._dragRaf;
		}
	}
	$(".result-me-gauge .graph-bar").addClass("result-me-before-bar");
	$(".result-me-gauge")
		.append($("<div>").addClass("graph-bar result-me-current-bar"))
		.append($("<div>").addClass("graph-bar result-me-bonus-bar"));
	// 메뉴 버튼
	for (i in $stage.dialog) {
		if ($stage.dialog[i].children(".dialog-head").hasClass("no-close")) continue;

		$stage.dialog[i].children(".dialog-head").append($("<div>").addClass("closeBtn").on('click', function (e) {
			$(e.currentTarget).parent().parent().hide();
		}).hotkey(false, 27));
	}
	window.addEventListener('keydown', function (e) {
		var key = e.keyCode;
		var $ok, $no;

		if (key != 13 && key != 27) return;
		if (key == 13 && (e.isComposing || e.shiftKey)) return;
		if ($stage.dialog.alert.is(":visible")) {
			if (!$stage.dialog.alertCancel.is(":visible")) return;
			if ($stage.dialog.alertOK.text() != L['OK'] || $stage.dialog.alertCancel.text() != L['NO']) return;
			$ok = $stage.dialog.alertOK;
			$no = $stage.dialog.alertCancel;
		} else if ($stage.dialog.purchase.is(":visible")) {
			$ok = $stage.dialog.purchaseOK;
			$no = $stage.dialog.purchaseNO;
		} else return;

		e.preventDefault();
		e.stopPropagation();
		if (key == 13 && $ok.prop('disabled')) return;
		(key == 13 ? $ok : $no).trigger('click');
	}, true);
	$stage.menu.help.on('click', function (e) {
		$("#help-board").attr('src', "/help");
		showDialog($stage.dialog.help);
	});
	$stage.menu.setting.on('click', function (e) {
		showDialog($stage.dialog.setting);
	});
	$stage.menu.community.on('click', function (e) {
		if ($data.guest) return fail(451);
		showDialog($stage.dialog.community);
	});
	$stage.menu.blacklist.on('click', function (e) {
		showBlacklist();
		showDialog($stage.dialog.blacklist);
	});
	$stage.dialog.commRequestOpen.on('click', function (e) {
		showDialog($stage.dialog.friendRequest);
	});
	$stage.dialog.commFriendAdd.on('click', function (e) {
		showPrompt(L['friendAddNotice'], function (name) {
			var id;

			if (!name || !(name = name.trim())) return;
			id = $data.users[name] ? name : findOnlineUserIdByName(name);
			if (!id) return showAlert(L['error_450'] + escapeHtml(name));
			if (id == $data.id) return fail(492);
			if ($data.friends && $data.friends[id]) return fail(493);
			send('friendAdd', { target: id }, true);
		});
	});
	function prepareRoomTitle(current) {
		var $guest = $("#room-title-guest");

		$("#room-title").toggle(!$data.guest);
		$guest.toggle(!!$data.guest);
		if ($data.guest) $("#room-noguest-panel").hide();
		$guest.children(".current-title").remove();
		if (!current) return;
		$("#room-title").val(current);
		if (!$guest.children().filter(function () { return this.value === current; }).length) {
			$guest.prepend($("<option>").addClass("current-title").attr('value', current).text(badWords(current)));
		}
		$guest.val(current);
	}
	$stage.menu.newRoom.on('click', function (e) {
		var $d;

		$stage.dialog.quick.hide();

		$data.typeRoom = 'enter';
		prepareRoomTitle();
		showDialog($d = $stage.dialog.room);
		$d.find(".dialog-title").html(L['newRoom']);
	});
	$stage.menu.setRoom.on('click', function (e) {
		var $d;
		var rule = RULE[MODE[$data.room.mode]];
		var i, k;

		$data.typeRoom = 'setRoom';
		prepareRoomTitle($data.room.title);
		$("#room-limit").val($data.room.limit);
		$("#room-mode").val($data.room.mode).trigger('change');
		$("#room-round").val($data.room.round);
		$("#room-time").val($data.room.time / rule.time);
		$("#room-rule").val($data.room.rule || "samsam");
		$("#choose-db").val($data.room.db || "p");
		if ($data.room.pq) {
			$("#room-pq-order").val($data.room.pq.order || "correct");
			$("#room-pq-wordlength").val($data.room.pq.wordlength || "short");
		}
		for (i in OPTIONS) {
			k = OPTIONS[i].name.toLowerCase();
			$("#room-" + k).attr('checked', $data.room.opts[k]);
		}
		$data._injpick = $data.room.opts.injpick;
		showDialog($d = $stage.dialog.room);
		$d.find(".dialog-title").html(L['setRoom']);
	});
	function updateGameOptions(opts, prefix) {
		var i, k;

		for (i in OPTIONS) {
			k = OPTIONS[i].name.toLowerCase();
			if (opts.indexOf(i) == -1 || (k == "noguest" && $data.guest)) $("#" + prefix + "-" + k + "-panel").hide();
			else $("#" + prefix + "-" + k + "-panel").show();
		}
	}
	function getGameOptions(prefix) {
		var i, name, opts = {};

		for (i in OPTIONS) {
			name = OPTIONS[i].name.toLowerCase();

			if ($("#" + prefix + "-" + name).is(':checked')) opts[name] = true;
		}
		return opts;
	}
	function isRoomMatched(room, mode, opts, all) {
		var i;

		if (!all) {
			if (room.gaming) return false;
			if (room.password) return false;
			if (room.players.length >= room.limit) return false;
		}
		if (room.mode != mode) return false;
		if ($data.guest && room.opts.noguest) return false;
		for (i in opts) if (!room.opts[i]) return false;
		return true;
	}
	$("#quick-mode, #QuickDiag .game-option").on('change', function (e) {
		var val = $("#quick-mode").val();
		var ct = 0;
		var i, opts;

		if (e.currentTarget.id == "quick-mode") {
			$("#QuickDiag .game-option").prop('checked', false);
		}
		opts = getGameOptions('quick');
		updateGameOptions(RULE[MODE[val]].opts, 'quick');
		for (i in $data.rooms) {
			if (isRoomMatched($data.rooms[i], val, opts, true)) ct++;
		}
		$("#quick-status").html(L['quickStatus'] + " " + ct);
	});
	$stage.menu.quickRoom.on('click', function (e) {
		$stage.dialog.room.hide();
		showDialog($stage.dialog.quick);
		if ($stage.dialog.quick.is(':visible')) {
			$("#QuickDiag>.dialog-body").find("*").prop('disabled', false);
			$("#quick-mode").trigger('change');
			$("#quick-queue").html("");
			$stage.dialog.quickOK.removeClass("searching").html(L['OK']);
		}
	});
	$stage.dialog.quickOK.on('click', function (e) {
		var mode = $("#quick-mode").val();
		var opts = getGameOptions('quick');

		if (getOnly() != "for-lobby") return;
		if ($stage.dialog.quickOK.hasClass("searching")) {
			$stage.dialog.quick.hide();
			quickTick();
			$stage.menu.quickRoom.trigger('click');
			return;
		}
		$("#QuickDiag>.dialog-body").find("*").prop('disabled', true);
		$stage.dialog.quickOK.addClass("searching").html("<i class='fa fa-spinner fa-spin'></i> " + L['NO']).prop('disabled', false);
		$data._quickn = 0;
		$data._quickT = addInterval(quickTick, 1000);
		function quickTick() {
			var i, arr = [];

			if (!$stage.dialog.quick.is(':visible')) {
				clearTimeout($data._quickT);
				return;
			}
			$("#quick-queue").html(L['quickQueue'] + " " + prettyTime($data._quickn++ * 1000));
			for (i in $data.rooms) {
				if (isRoomMatched($data.rooms[i], mode, opts)) arr.push(i);
			}
			if (arr.length) {
				i = arr[Math.floor(Math.random() * arr.length)];
				$data._preQuick = true;
				$("#room-" + i).trigger('click');
			}
		}
	});
	$("#room-mode").on('change', function (e) {
		var v = $("#room-mode").val();
		var rule = RULE[MODE[v]];
		$("#game-mode-expl").html(L['modex' + v]);

		updateGameOptions(rule.opts, 'room');

		if (!$data._injpick) $data._injpick = [];
		if (!$data._quizpick) $data._quizpick = [];
		if (rule.opts.indexOf("ijp") != -1) $("#room-injpick-panel").show();
		else $("#room-injpick-panel").hide();
		if (rule.opts.indexOf("sqj") != -1) $("#room-speedquizpick-panel").show();
		else $("#room-speedquizpick-panel").hide();
		if (rule.rule == "Typing" || rule.rule == "Mathquiz") $("#room-round").val(3);
		$("#room-time").children("option").each(function (i, o) {
			$(o).html(Number($(o).val()) * rule.time + L['SECOND']);
		});
		if (rule.rule == "PictureQuiz") $(".pqoption").show();
		else $(".pqoption").hide();
	}).trigger('change');
	$stage.menu.spectate.on('click', function (e) {
		var mode = $stage.menu.spectate.hasClass("toggled");

		if (mode) {
			send('form', { mode: "J" });
			$stage.menu.spectate.removeClass("toggled");
		} else {
			send('form', { mode: "S" });
			$stage.menu.spectate.addClass("toggled");
		}
	});
	$stage.menu.shop.on('click', function (e) {
		if ($data._shop = !$data._shop) {
			loadShop();
			$stage.menu.shop.addClass("toggled");
		} else {
			$stage.menu.shop.removeClass("toggled");
		}
		updateUI();
	});
	$(".shop-type").on('click', function (e) {
		var $target = $(e.currentTarget);
		var type = $target.attr('id').slice(10);

		$(".shop-type.selected").removeClass("selected");
		$target.addClass("selected");

		filterShop(type == 'all' || $target.attr('value'), $("#shop-search").val());
	});
	$("[name=shop-sort]").on('change', sortShop);
	$("#shop-search").on('input', function (e) {
		var $selected = $(".shop-type.selected");
		var type = $selected.attr('id').slice(10);

		filterShop(type == 'all' || $selected.attr('value'), e.currentTarget.value);
	});
	$stage.menu.dict.on('click', function (e) {
		showDialog($stage.dialog.dict);
	});
	$stage.menu.wordPlus.on('click', function (e) {
		showDialog($stage.dialog.wordPlus);
	});
	$stage.menu.invite.on('click', function (e) {
		if (!$data._inviteLevelSet) {
			$data._inviteLevelSet = true;
			$("#invite-robot-level").val($data.admin ? 5 : 2);
		}
		showDialog($stage.dialog.invite);
		updateUserList(true);
	});
	$stage.menu.practice.on('click', function (e) {
		if (RULE[MODE[$data.room.mode]].ai) {
			$("#PracticeDiag .dialog-title").html(L['practice']);
			$("#ai-team").val(0).prop('disabled', true);
			showDialog($stage.dialog.practice);
		} else {
			send('practice', { level: -1 });
		}
	});
	$stage.menu.ready.on('click', function (e) {
		send('ready');
	});
	$stage.menu.start.on('click', function (e) {
		send('start');
	});
	$stage.menu.exit.on('click', function (e) {
		if ($data.room.gaming) {
			if (needsExitReserve()) {
				$data._exitReserved = !$data._exitReserved;
				notice(L[$data._exitReserved ? 'exitReserved' : 'exitReserveCanceled']);
				updateExitButton();
				return;
			}
			showConfirm(L['sureExit'], function () {
				clearGame();
				send('leave');
			});
			return;
		}
		send('leave');
	});
	$stage.menu.replay.on('click', function (e) {
		if ($data._replay) {
			replayStop();
		}
		showDialog($stage.dialog.replay);
		initReplayDialog();
		if ($stage.dialog.replay.is(':visible')) {
			$("#replay-file").trigger('change');
		}
	});
	$stage.menu.roomRefresh.on('click', function (e) {
		var $icon = $stage.menu.roomRefresh.find(".fa-refresh");

		updateRoomList(true);
		if ($icon.hasClass("fa-spin")) return;
		$icon.addClass("fa-spin");
		setTimeout(function () {
			$icon.removeClass("fa-spin");
		}, 1000);
	});
	$stage.menu.leaderboard.on('click', function (e) {
		$data._lbpage = 0;
		if ($stage.dialog.leaderboard.is(":visible")) {
			$stage.dialog.leaderboard.hide();
		} else $.get("/ranking", function (res) {
			drawLeaderboard(res);
			showDialog($stage.dialog.leaderboard);
		});
	});
	$stage.dialog.lbPrev.on('click', function (e) {
		$(e.currentTarget).attr('disabled', true);
		$.get("/ranking?p=" + ($data._lbpage - 1), function (res) {
			drawLeaderboard(res);
		});
	});
	$stage.dialog.lbMe.on('click', function (e) {
		$(e.currentTarget).attr('disabled', true);
		$.get("/ranking?id=" + $data.id, function (res) {
			drawLeaderboard(res);
		});
	});
	$stage.dialog.lbNext.on('click', function (e) {
		$(e.currentTarget).attr('disabled', true);
		$.get("/ranking?p=" + ($data._lbpage + 1), function (res) {
			drawLeaderboard(res);
		});
	});
	$stage.dialog.settingServer.on('click', function (e) {
		location.href = "/";
	});
	$stage.dialog.settingOK.on('click', function (e) {
		if (typeof saveLocalSettings === "function") {
			saveLocalSettings();
		}
		$stage.dialog.setting.hide();
	});
	$stage.dialog.settingReset.on('click', function (e) {
		if (typeof resetLocalSettings === "function") {
			resetLocalSettings();
		}
	});
	$stage.dialog.profileLevel.on('click', function (e) {
		$("#PracticeDiag .dialog-title").html(L['robot']);
		$("#ai-team").prop('disabled', false);
		showDialog($stage.dialog.practice);
	});
	$stage.dialog.practiceOK.on('click', function (e) {
		var level = $("#practice-level").val();
		var team = $("#ai-team").val();

		$stage.dialog.practice.hide();
		if ($("#PracticeDiag .dialog-title").html() == L['robot']) {
			send('setAI', { target: $data._profiled, level: level, team: team });
		} else {
			send('practice', { level: level });
		}
	});
	$stage.dialog.roomOK.on('click', function (e) {
		var i, k, opts = {
			injpick: $data._injpick,
			speedquizpick: $data._speedquizpick
		};
		for (i in OPTIONS) {
			k = OPTIONS[i].name.toLowerCase();
			opts[k] = $("#room-" + k).is(':checked');
		}
		send($data.typeRoom, {
			title: $data.guest ? $("#room-title-guest").val() : $("#room-title").val().trim() || $("#room-title").attr('placeholder').trim(),
			password: $("#room-pw").val(),
			limit: $("#room-limit").val(),
			mode: $("#room-mode").val(),
			round: $("#room-round").val(),
			time: $("#room-time").val(),
			db: $("#choose-db").val(),
			rule: $("#room-rule").val(),
			opts: opts,
			pq: {
				order: $("#room-pq-order").val(),
				wordlength: $("#room-pq-wordlength").val()
			}
		});
		$stage.dialog.room.hide();
	});
	$stage.dialog.resultOK.on('click', function (e) {
		if ($data._resultPage == 1 && $data._resultRank) {
			drawRanking($data._resultRank[$data.id]);
			return;
		}
		if ($data.practicing) {
			$data.room.gaming = true;
			send('leave');
		}
		$data.resulting = false;
		$stage.dialog.result.hide();
		delete $data._replay;
		delete $data._resultRank;
		$stage.box.room.height(360);
		playBGM('lobby');
		forkChat();
		updateUI();
	});
	$stage.dialog.resultSave.on('click', function (e) {
		var date = new Date($rec.time);
		var blob = new Blob([JSON.stringify($rec)], { type: "text/plain" });
		var url = URL.createObjectURL(blob);
		var fileName = "KKuTu" + (
			date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate() + " "
			+ date.getHours() + "-" + date.getMinutes() + "-" + date.getSeconds()
		) + ".lkt";
		var $a = $("<a>").attr({
			'download': fileName,
			'href': url
		}).on('click', function (e) {
			$a.remove();
		});
		$("#Jungle").append($a);
		$a[0].click();
	});
	$stage.dialog.dictInjeong.on('click', function (e) {
		var $target = $(e.currentTarget);

		if ($target.is(':disabled')) return;
		if (!$("#dict-theme").val()) return;
		$target.prop('disabled', true);
		$("#dict-output").html(L['searching']);
		$.get("/injeong/" + $("#dict-input").val() + "?theme=" + $("#dict-theme").val(), function (res) {
			addTimeout(function () {
				$target.prop('disabled', false);
			}, 2000);
			if (res.error) return $("#dict-output").html(res.error + ": " + L['wpFail_' + res.error]);

			$("#dict-output").html(L['wpSuccess'] + "(" + res.message + ")");
		});
	});
	function getRequestWords() {
		var seen = {};

		return ($("#wreq-words").val() || "").split(/[\s,]+/).filter(function (w) {
			if (!w || seen[w]) return false;
			return seen[w] = true;
		});
	}
	function updateRequestCount() {
		$("#wreq-count").text(L['wrCount'].replace("{V1}", getRequestWords().length));
	}
	$("#dict-request").on('click', function (e) {
		if ($data.guest) return fail(421);
		$("#wreq-words").val(($("#dict-input").val() || "").replace(/[^가-힣0-9]/g, ""));
		$("#wreq-theme").val("");
		updateRequestCount();
		if (!showDialog($stage.dialog.wordRequest, true)) return;
		$("#wreq-theme").focus();
	});
	$("#wreq-words").on('input', updateRequestCount);
	$("#wreq-ok").on('click', function (e) {
		var $btn = $(e.currentTarget);
		var words = getRequestWords();

		if ($btn.is(':disabled')) return;
		if (!$("#wreq-theme").val()) return fail(491);
		if (!words.length) return fail(490);
		$btn.prop('disabled', true);
		$.post("/word-request", { words: words.join(","), theme: $("#wreq-theme").val() }, function (res) {
			var msg = [], why = {};

			$btn.prop('disabled', false);
			if (res.error) return fail(res.error);
			if (res.added.length) {
				msg.push(L['wrDone'].replace("{V1}", res.added.length));
				$("#wreq-words").val("");
				updateRequestCount();
			}
			res.skipped.forEach(function (o) { (why[o.error] = why[o.error] || []).push(o.word); });
			Object.keys(why).forEach(function (code) {
				msg.push(L['wrSkip_' + code] + ": " + why[code].map(function (w) { return $("<i>").text(w).html(); }).join(", "));
			});
			showAlert(msg.join("<br>"));
		}).fail(function () {
			$btn.prop('disabled', false);
		});
	});
	$stage.dialog.dictSearch.on('click', function (e) {
		var $target = $(e.currentTarget);

		if ($target.is(':disabled')) return;
		$target.prop('disabled', true);
		$("#dict-output").html(L['searching']);
		tryDict($("#dict-input").val(), function (res) {
			addTimeout(function () {
				$target.prop('disabled', false);
			}, 500);
			if (res.error) return $("#dict-output").html(res.error + ": " + L['wpFail_' + res.error]);

			$("#dict-output").html(processWord(res.word, res.mean, res.theme, res.type.split(',')));
		});
	}).hotkey($("#dict-input"), 13);
	$stage.dialog.wordPlusOK.on('click', function (e) {
		var t;
		if ($stage.dialog.wordPlusOK.hasClass("searching")) return;
		if (!(t = $("#wp-input").val())) return;
		t = t.replace(/[^a-z가-힣]/g, "");
		if (t.length < 2) return;

		$("#wp-input").val("");
		$(e.currentTarget).addClass("searching").html("<i class='fa fa-spin fa-spinner'></i>");
		send('wp', { value: t });
	}).hotkey($("#wp-input"), 13);
	$stage.dialog.inviteRobot.on('click', function (e) {
		requestInvite("AI");
	});
	$stage.box.me.on('click', function (e) {
		requestProfile($data.id);
	});
	$stage.dialog.roomInfoJoin.on('click', function (e) {
		$stage.dialog.roomInfo.hide();
		tryJoin($data._roominfo);
	});
	$stage.dialog.profileHandover.on('click', function (e) {
		showConfirm(L['sureHandover'], function () {
			send('handover', { target: $data._profiled });
		});
	});
	$stage.dialog.profileKick.on('click', function (e) {
		send('kick', { robot: $data.robots.hasOwnProperty($data._profiled), target: $data._profiled });
	});
	$stage.dialog.profileShut.on('click', function (e) {
		var o = $data.users[$data._profiled] || $data._profiled_obj;
		if (!o) return;

		var targetName = o.profile.title || o.profile.name;
		var $btn = $(e.currentTarget);
		toggleShutBlock(targetName);
		if ($data._shut.hasOwnProperty(targetName)) {
			$btn.text(L['liftshut']);
		} else {
			$btn.text(L['shut']);
		}
	});
	$stage.dialog.profileWhisper.on('click', function (e) {
		var o = $data.users[$data._profiled];

		$stage.talk.val("/e " + getCallName(o) + " ").focus();
	});
	$stage.dialog.profileReport.on('click', function (e) {
		requestReport();
	});
	$stage.dialog.reportOK.on('click', function (e) {
		submitReport();
	});
	$stage.dialog.profileCopyId.on('click', function (e) {
		var id = String($data._profiled || "");
		var $t;

		if (!id) return;
		if (navigator.clipboard && window.isSecureContext) {
			navigator.clipboard.writeText(id).then(function () {
				notice(L['idCopied'] + id);
			});
			return;
		}
		$t = $("<textarea>").val(id).css({ position: "fixed", opacity: 0 }).appendTo("body");
		$t[0].select();
		document.execCommand('copy');
		$t.remove();
		notice(L['idCopied'] + id);
	});
	$stage.dialog.profileFriend.on('click', function (e) {
		if (!$data.users[$data._profiled]) return fail(450);

		send('friendAdd', { target: $data._profiled }, true);
	});
	$stage.dialog.profileDress.on('click', function (e) {
		// alert(L['error_555']);
		if ($data.guest) return fail(421);
		if ($data._gaming) return fail(438);
		if (showDialog($stage.dialog.dress)) $.get("/box", function (res) {
			if (res.error) return fail(res.error);

			$data.box = res;
			drawMyDress();
		});
	});
	$stage.dialog.dressOK.on('click', function (e) {
		const data = {};
		$(e.currentTarget).attr('disabled', true);
		if ($("#dress-nickname").val() && $("#dress-nickname").val() !== $data.nickname) data.nickname = $("#dress-nickname").val();
		if ($("#dress-exordial").val() !== undefined && $("#dress-exordial").val() !== $data.exordial) data.exordial = $("#dress-exordial").val();

		if (data.nickname && $data.NICKNAME_LIMIT.REGEX.test(data.nickname)) {
			showConfirm(L.confirmNickPolicy, function () {
				data.nickname = data.nickname.replace($data.NICKNAME_LIMIT.REGEX, "");
				processProfileChange(data);
			}, function () {
				data.nickname = undefined;
				processProfileChange(data);
			});
		} else {
			processProfileChange(data);
		}

		function processProfileChange(data) {
			if (!data.nickname && data.exordial === undefined) {
				$stage.dialog.dressOK.attr("disabled", false);
				$stage.dialog.dress.hide();
				return;
			}
			showConfirm((data.nickname && $data.users[$data.id].fixed ? L.confirmReleaseFix + "\n\n" : "") + ($data.NICKNAME_LIMIT.TERM > 0 ? L.confirmNickChangeLimit.replace("{V1}", $data.NICKNAME_LIMIT.TERM) : L.confirmNickChange), function () {
				$.post("/profile", data, function (res) {
					if (res.error) return fail(res.error);
					const message = [];
					if (data.nickname) {
						$("#account-info").text($data.users[$data.id].nickname = $data.users[$data.id].profile.title = $data.users[$data.id].profile.name = $data.nickname = data.nickname);
						$data.users[$data.id].fixed = false;
						message.push(L.nickChanged.replace("{V1}", data.nickname));
					}
					if (data.exordial !== undefined) message.push(L.exorChanged.replace("{V1}", $data.users[$data.id].exordial = $data.exordial = data.exordial));

					send("updateProfile", data, true);
					showAlert(message.join("\n"));
				});
				$stage.dialog.dressOK.attr("disabled", false);
				$stage.dialog.dress.hide();
			}, function () {
				$stage.dialog.dressOK.attr("disabled", false);
				$stage.dialog.dress.hide();
			});
		}
	});
	$("#dress-fix-nick").on('change', function (e) {
		var my = $data.users[$data.id];
		var cost = Number($(e.currentTarget).attr('data-cost'));

		if (!e.currentTarget.checked || my.fixed) return updateFixNick();
		updateFixNick();
		if ($data.guest) return fail(421);
		if ($("#dress-nickname").val() !== $data.nickname) return fail(481);
		showConfirm(L['sureFixNick'].replace("{V1}", $data.nickname).replace("{V2}", commify(cost)), function () {
			$.post("/nickname/fix", function (res) {
				if (res.error) return fail(res.error);
				my.money = res.money;
				my.fixed = true;
				updateFixNick();
				updateMe();
				send('refresh');
				send('updateProfile', {}, true);
				showAlert(L['fixedNickDone'].replace("{V1}", res.nickname));
			});
		});
	});
	$("#DressDiag .dress-type").on('click', function (e) {
		var $target = $(e.currentTarget);
		var type = $target.attr('id').slice(11);

		$(".dress-type.selected").removeClass("selected");
		$target.addClass("selected");

		drawMyGoods(type == 'all' || $target.attr('value'));
	});
	$("#dress-cf").on('click', function (e) {
		if ($data._gaming) return fail(438);
		if (showDialog($stage.dialog.charFactory)) drawCharFactory();
	});
	$("#nickname-setup-ok").on('click', function (e) {
		var nickname = $.trim($("#nickname-setup-input").val());
		var my = $data.users[$data.id];

		if (!nickname) return fail(475);
		$data.NICKNAME_LIMIT.REGEX.lastIndex = 0;
		if ($data.NICKNAME_LIMIT.REGEX.test(nickname)) return fail(474);
		$("#nickname-setup-ok").attr('disabled', true);
		$.post("/nickname/setup", { nickname: nickname }, function (res) {
			$("#nickname-setup-ok").attr('disabled', false);
			if (res.error) {
				if (res.error == 473) {
					$("#NicknameSetupDiag").hide();
					$("#NicknameSetupCover").hide();
				}
				return fail(res.error);
			}
			$("#account-info").text(my.nickname = my.profile.title = my.profile.name = $data.nickname = res.nickname);
			send("updateProfile", { nickname: res.nickname }, true);
			$("#NicknameSetupDiag").hide();
			$("#NicknameSetupCover").hide();
			showAlert(L.nickChanged.replace("{V1}", res.nickname));
		});
	});
	$("#nickname-setup-input").on('keydown', function (e) {
		if (e.keyCode == 13) $("#nickname-setup-ok").trigger('click');
	});
	$("#dress-enhance").on('click', function (e) {
		if ($data.guest) return fail(421);
		if ($data._gaming) return fail(438);
		if (!showDialog($("#EnhanceDiag"))) return;
		loadEnhance(drawEnhance);
	});
	$("#enhance-aid-rate, #enhance-aid-safe").on('change', function (e) {
		if (!$data._enhAid) $data._enhAid = { rate: false, safe: false };
		$data._enhAid[this.id == "enhance-aid-rate" ? 'rate' : 'safe'] = this.checked;
		drawEnhanceInfo();
	});
	$("#enhance-ok").on('click', function (e) {
		var id = $data._enhSel;

		var aid = $data._enhAid || {};

		if (!id) return;
		if ($data._gaming) return fail(438);
		showConfirm(L['enhanceConfirm'] + ((aid.rate || aid.safe) ? "<br>" + L['enhanceAidUsed'] : ""), function () {
			if ($data._gaming) return fail(438);
			$("#enhance-ok").prop('disabled', true);
			$.post("/enhance/" + encodeURIComponent(id), { rate: !!aid.rate, safe: !!aid.safe }, function (res) {
				var my = $data.users[$data.id];

				if (res.error) {
					drawEnhanceInfo();
					return fail(res.error);
				}
				my.money = res.money;
				$data.enhance.levels[id] = res.level;
				if (res.box) my.box = $data.box = res.box;
				if (res.destroyed) {
					$data._enhSel = null;
				}
				if (res.box && $("#DressDiag").is(":visible")) drawMyGoods($data._avGroup === undefined ? true : $data._avGroup);
				updateMe();
				send('refresh');
				drawEnhance();
				playSound(res.success ? 'success' : 'fail');
				if (res.destroyed) showAlert(L['enhanceDestroyed'] + "\n" + commify(res.refund) + L['enhanceRefund']);
				else showAlert(L[res.success ? 'enhanceSuccess' : 'enhanceFail']);
			});
		});
	});
	$("#dress-wardrobe").on('click', function (e) {
		if ($data.guest) return fail(421);
		if ($data._gaming) return fail(438);
		showDialog($("#WardrobeDiag"));
		openWardrobe();
	});
	$('#wardrobe-save').on('click', function (e) {
		$('#WardrobeDiag').hide();
		showAlert(L['wardrobeSaved']);
	});
	$(document).on('click', '.wardrobe-slot', function (e) {
		$('.wardrobe-slot.selected').removeClass('selected');
		$(this).addClass('selected');
	});


	$('#wardrobe-close').on('click', function (e) {
		$('#WardrobeDiag').hide();
	});

	function openWardrobe() {
		var key = 'wardrobe_' + $data.id;
		var slots = JSON.parse(localStorage.getItem(key) || '[]');
		while (slots.length < 5) slots.push(null);

		$('#wardrobe-grid .wardrobe-slot').each(function (index) {
			var slot = slots[index];
			var $me = $(this);
			var $view = $me.find('.wardrobe-view');
			var $label = $me.find('.wardrobe-label');
			var $loadBtn = $me.find('.wardrobe-load');
			var $delBtn = $me.find('.wardrobe-delete');

			$view.empty();
			$label.text((slot && slot.name) || ((index + 1) + '번 슬롯'))
				.attr('title', '클릭하여 이름 변경')
				.css('cursor', 'pointer');

			if (slot && slot.equip) {
				$loadBtn.prop('disabled', false);
				$delBtn.prop('disabled', false);
				renderMoremi($view, slot.equip);
			} else {
				$loadBtn.prop('disabled', true);
				$delBtn.prop('disabled', true);
			}
		});
	}
	window.openWardrobe = openWardrobe;
	$(document).on('click', '.wardrobe-label', function (e) {
		e.stopPropagation();
		var $label = $(this);
		if ($label.find('input').length) return;
		var idx = $label.closest('.wardrobe-slot').data('index');
		var key = 'wardrobe_' + $data.id;
		var slots = JSON.parse(localStorage.getItem(key) || '[]');
		while (slots.length < 5) slots.push(null);
		var defName = (idx + 1) + '번 슬롯';
		var $input = $('<input type="text" maxlength="12">')
			.val((slots[idx] && slots[idx].name) || defName)
			.css({ width: '100%', height: '15px', 'font-size': '11px', 'text-align': 'center', 'box-sizing': 'border-box', padding: 0, float: 'none' });
		var done = false;
		function finish(save) {
			if (done) return;
			done = true;
			if (save) {
				var name = $.trim($input.val());
				if (name === defName) name = '';
				if (name) {
					slots[idx] = slots[idx] || {};
					slots[idx].name = name;
				} else if (slots[idx]) {
					delete slots[idx].name;
					if (!slots[idx].equip) slots[idx] = null;
				}
				localStorage.setItem(key, JSON.stringify(slots));
			}
			openWardrobe();
		}
		$input.on('keydown', function (ev) {
			ev.stopPropagation();
			if (ev.keyCode == 13) finish(true);
			else if (ev.keyCode == 27) finish(false);
		}).on('blur', function () { finish(true); })
			.on('click', function (ev) { ev.stopPropagation(); });
		$label.empty().append($input);
		$input.focus().select();
	});
	$(document).on('click', '.wardrobe-save-slot', function (e) {
		var idx = $(e.currentTarget).data('index');
		var key = 'wardrobe_' + $data.id;
		var slots = JSON.parse(localStorage.getItem(key) || '[]');
		while (slots.length < 5) slots.push(null);

		showConfirm((idx + 1) + '번 슬롯에 현재 코디를 저장할까요?', function () {
			slots[idx] = {
				name: slots[idx] && slots[idx].name,
				equip: $.extend(true, {}, $data.users[$data.id].equip),
				time: Date.now()
			};
			localStorage.setItem(key, JSON.stringify(slots));
			openWardrobe();
		});
	});

	$(document).on('click', '.wardrobe-load', function (e) {
		var idx = $(e.currentTarget).data('index');
		var key = 'wardrobe_' + $data.id;
		var slots = JSON.parse(localStorage.getItem(key) || '[]');
		while (slots.length < 5) slots.push(null);
		var slot = slots[idx];

		if (!slot || !slot.equip) return showAlert(L['wardrobeEmpty']);

		showConfirm(L['confirmLoad'], function () {
			var rawSaved = slot.equip || {};
			var current = $.extend({}, $data.users[$data.id].equip || {});
			var owned = {};
			var calls = [];
			var saved = {};
			var hasMissingItem = false;

			for (var itemId in ($data.box || {})) owned[itemId] = true;
			for (var part in current) if (current[part]) owned[current[part]] = true;
			for (var part in rawSaved) {
				var targetId = rawSaved[part];
				if (!targetId) continue;
				if (!owned[targetId]) {
					hasMissingItem = true;
					continue;
				}
				saved[part] = targetId;
			}

			if (hasMissingItem) {
				return showConfirm(L['notItem'], function () {
					applySaved(saved);
				});
			}

			applySaved(saved);

			function applySaved(savedEquip) {
				calls = [];

				function getEquipData(part) {
					if (part == 'Mlhand') return { isLeft: true };
					if (part == 'Mrhand') return { isLeft: false };
					return {};
				}

				function queueEquip(itemId, part) {
					calls.push(function (done) {
						$.post('/equip/' + itemId, getEquipData(part), function (res) {
							if (res.error) {
								showAlert('코디 적용 실패: ' + (L['error_' + res.error] || ('#' + res.error)));
								done();
								return;
							}
							$data.box = res.box;
							$data.users[$data.id].equip = res.equip;
							done();
						});
					});
				}

				for (var part in current) {
					var curId = current[part];
					var targetId = savedEquip[part];
					if (!curId) continue;
					if (curId === targetId) continue;
					queueEquip(curId, part);
				}

				for (var part in savedEquip) {
					var targetId = savedEquip[part];
					var curId = current[part];
					if (!targetId) continue;
					if (curId === targetId) continue;
					queueEquip(targetId, part);
				}
				(function run(i) {
					if (i >= calls.length) {
						drawMyDress($data._avGroup);
						send('refresh');
						$stage.dialog.alertText.html(L['loaded']);
						$stage.dialog.alertCancel.hide().off('click');
						$stage.dialog.alertOK.off('click').on('click', function () {
							$stage.dialog.alert.hide();
							location.reload();
						});
						showDialog($stage.dialog.alert);
						return;
					}
					calls[i](function () { run(i + 1); });
				})(0);
			}
		});
	});

	$(document).on('click', '.wardrobe-delete', function (e) {
		var idx = $(e.currentTarget).data('index');
		var key = 'wardrobe_' + $data.id;
		var slots = JSON.parse(localStorage.getItem(key) || '[]');
		while (slots.length < 5) slots.push(null);

		if (!slots[idx] || !slots[idx].equip) {
			return;
		}

		showConfirm(L['confirmDelete'], function () {
			slots[idx] = null;
			localStorage.setItem(key, JSON.stringify(slots));
			openWardrobe();
		});
	});

	$("#cf-search").on('input', function (e) {
		filterCFGoods();
	});
	$("#cf-auto").on('click', function (e) {
		$.get("/cf-auto", function (res) {
			if (res.error) return fail(res.error);
			if (!$data._cfFillWord || !$data._cfFillWord(res.word)) return fail(471);
		});
	});
	$stage.dialog.cfCompose.on('click', function (e) {
		if (!$stage.dialog.cfCompose.hasClass("cf-composable")) return fail(436);
		showConfirm(L['cfSureCompose'], function () {
			$.post("/cf", { tray: $data._tray.join('|') }, function (res) {
				var i;

				if (res.error) return fail(res.error);
				send('refresh');
				showAlert(L['cfComposed']);
				$data.users[$data.id].money = res.money;
				$data.box = res.box;
				for (i in res.gain) queueObtain(res.gain[i]);

				drawMyDress($data._avGroup);
				updateMe();
				drawCharFactory();
			});
		});
	});
	$("#room-injeong-pick").on('click', function (e) {
		var rule = RULE[MODE[$("#room-mode").val()]];
		var i;

		$("#injpick-list>div").hide();
		if (rule.lang == "ko") {
			$data._ijkey = "#ko-pick-";
			$("#ko-pick-list").show();
		} else if (rule.lang == "en") {
			$data._ijkey = "#en-pick-";
			$("#en-pick-list").show();
		}
		$stage.dialog.injPickNo.trigger('click');
		for (i in $data._injpick) {
			$($data._ijkey + $data._injpick[i]).prop('checked', true);
		}
		showDialog($stage.dialog.injPick);
	});
	$stage.dialog.injPickAll.on('click', function (e) {
		$("#injpick-list input").prop('checked', true);
	});
	$stage.dialog.injPickNo.on('click', function (e) {
		$("#injpick-list input").prop('checked', false);
	});
	$("#injpick-list").on('change', '.injpick-group-selector', function (e) {
		var $group = $(e.currentTarget);

		$("#ko-pick-list ." + $group.data('topic-class')).prop('checked', $group.is(':checked'));
	});
	$stage.dialog.injPickOK.on('click', function (e) {
		var $target = $($data._ijkey + "list");
		var list = [];

		$data._injpick = $target.find("input:not(.injpick-group-selector)").each(function (i, o) {
			var $o = $(o);
			var id = $o.attr('id').slice(8);

			if ($o.is(':checked')) list.push(id);
		});
		$data._injpick = list;
		$stage.dialog.injPick.hide();
	});
	$("#room-speedquiz-pick, #room-speedquiz-pick-flat").on('click', function (e) {
		var i;

		$("#speedquizpick-no").trigger('click');
		for (i in $data._speedquizpick) {
			$("#speedquiz-pick-" + $data._speedquizpick[i]).prop('checked', true);
		}
		showDialog($stage.dialog.speedquizPick);
	});
	$stage.dialog.speedquizPickAll.on('click', function (e) {
		$("#speedquizpick-list input").prop('checked', true);
	});
	$stage.dialog.speedquizPickNo.on('click', function (e) {
		$("#speedquizpick-list input").prop('checked', false);
	});
	$stage.dialog.speedquizPickOK.on('click', function (e) {
		var list = [];

		$("#speedquizpick-list").find("input").each(function (i, o) {
			var $o = $(o);
			var id = $o.attr('id').slice(15);

			if ($o.is(':checked')) list.push(id);
		});
		$data._speedquizpick = list;
		send('room', { opts: { speedquizpick: list } });
		$stage.dialog.speedquizPick.hide();
	});
	$stage.dialog.kickVoteY.on('click', function (e) {
		send('kickVote', { agree: true });
		clearTimeout($data._kickTimer);
		$stage.dialog.kickVote.hide();
	});
	$stage.dialog.kickVoteN.on('click', function (e) {
		send('kickVote', { agree: false });
		clearTimeout($data._kickTimer);
		$stage.dialog.kickVote.hide();
	});
	$stage.dialog.purchaseOK.on('click', function (e) {
		$.post("/buy/" + $data._sgood, function (res) {
			var my = $data.users[$data.id];

			if (res.error) return fail(res.error);
			send('refresh');
			showAlert(L['purchased']);
			my.money = res.money;
			my.box = res.box;
			updateMe();
		});
		$stage.dialog.purchase.hide();
	});
	$stage.dialog.purchaseNO.on('click', function (e) {
		$stage.dialog.purchase.hide();
	});
	$stage.dialog.obtainOK.on('click', function (e) {
		var obj = $data._obtain.shift();

		if (obj) drawObtain(obj);
		else $stage.dialog.obtain.hide();
	});
	for (i = 0; i < 5; i++) $("#team-" + i).on('click', onTeam);
	function onTeam(e) {
		if ($(".team-selector").hasClass("team-unable")) return;

		send('team', { value: $(e.currentTarget).attr('id').slice(5) });
	}
	// 리플레이
	function initReplayDialog() {
		$stage.dialog.replayView.attr('disabled', true);
	}
	$("#replay-file").on('change', function (e) {
		var file = e.target.files[0];
		var reader = new FileReader();
		var $date = $("#replay-date").html("-");
		var $version = $("#replay-version").html("-");
		var $players = $("#replay-players").html("-");

		$rec = false;
		$stage.dialog.replayView.attr('disabled', true);
		if (!file) return;
		reader.readAsText(file);
		reader.onload = function (e) {
			var i, data;

			try {
				data = JSON.parse(e.target.result);
				$date.html((new Date(data.time)).toLocaleString());
				$version.html(data.version);
				$players.empty();
				for (i in data.players) {
					var u = data.players[i];
					var $p;

					$players.append($p = $("<div>").addClass("replay-player-bar ellipse")
						.text(u.title)
						.prepend(getLevelImage(u.data.score).addClass("users-level"))
					);
					if (u.id == data.me) $p.css('font-weight', "bold");
				}
				$rec = data;
				$stage.dialog.replayView.attr('disabled', false);
			} catch (ex) {
				console.warn(ex);
				return showAlert(L['replayError']);
			}
		};
	});
	$stage.dialog.replayView.on('click', function (e) {
		replayReady();
	});

	// 스팸
	addInterval(function () {
		if (spamCount > 0) spamCount = 0;
		else if (spamWarning > 0) spamWarning -= 0.03;
	}, 1000);

	function showAlert(message) {
		$stage.dialog.alertText.html(message);
		$stage.dialog.alertCancel.hide().off('click');
		$stage.dialog.alertOK.off('click').on('click', function (e) {
			$stage.dialog.alert.hide();
		});
		showDialog($stage.dialog.alert);
	}

	// 웹소켓 연결
	function connect() {
		ws = new _WebSocket($data.URL);
		ws.onopen = function (e) {
			loading();

			if ($data._sendQueue && $data._sendQueue.length > 0) {
				var queue = $data._sendQueue;
				$data._sendQueue = [];
				for (var i = 0; i < queue.length; i++) {
					if (queue[i].toMaster !== false) {
						send(queue[i].type, queue[i].data, queue[i].toMaster);
					}
				}
			}
			/*if($data.PUBLIC && mobile) $("#ad").append($("<ins>").addClass("daum_ddn_area")
				.css({ 'display': "none", 'margin-top': "10px", 'width': "100%" })
				.attr({
					'data-ad-unit': "DAN-1ib8r0w35a0qb",
					'data-ad-media': "4I8",
					'data-ad-pubuser': "3iI",
					'data-ad-type': "A",
					'data-ad-width': "320",
					'data-ad-height': "100"
				})
			).append($("<script>")
				.attr({
					'type': "text/javascript",
					'src': "//t1.daumcdn.net/adfit/static/ad.min.js"
				})
			);*/
		};
		ws.onmessage = _onMessage = function (e) {
			var data = JSON.parse(e.data);
			if (data.type === 'error' && data.code === 459) {
				return showAlert(L['error_459'].replace("{V1}", data.time));
			}

			onMessage(data);
		};
		ws.onclose = function (e) {
			var ct = L['closed'] + " (#" + e.code + ")";

			if (rws) rws.close();
			stopAllSounds();
			alert(ct);
			$.get("/kkutu_notice.html", function (res) {
				loading(res);
			});
		};
		ws.onerror = function (e) {
			console.warn(L['error'], e);
		};
	}
});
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

$lib.Classic.roundReady = function (data) {
	var i, len = $data.room.game.title.length;
	var $l;

	clearBoard();
	$data._roundTime = $data.room.time * 1000;
	$stage.game.display.html(getCharText(data.char, data.subChar));
	$stage.game.chain.show().html($data.chain = 0);
	if ($data.room.opts.mission) {
		$stage.game.items.show().css('opacity', 1).html($data.mission = data.mission);
	}
	if (MODE[$data.room.mode] == "KAP" || MODE[$data.room.mode] == "KAT") {
		$(".jjoDisplayBar .graph-bar").css({ 'float': "right", 'text-align': "left" });
	}
	drawRound(data.round);
	playSound('round_start');
	recordEvent('roundReady', { data: data });
};
$lib.Classic.turnStart = function (data) {
	$data.room.game.turn = data.turn;
	if (data.seq) $data.room.game.seq = data.seq;
	if (!($data._tid = $data.room.game.seq[data.turn])) return;
	if ($data._tid.robot) $data._tid = $data._tid.id;
	data.id = $data._tid;

	$stage.game.display.html($data._char = getCharText(data.char, data.subChar, data.wordLength));
	$("#game-user-" + data.id).addClass("game-user-current");
	if (!$data._replay) {
		$stage.game.here.css('display', (data.id == $data.id) ? "block" : "none");
		if (data.id == $data.id) {
			if (mobile) $stage.game.hereText.val("").focus();
			else $stage.talk.focus();
		}
	}
	$stage.game.items.html($data.mission = data.mission);

	ws.onmessage = _onMessage;
	clearInterval($data._tTime);
	clearTrespasses();
	$data._chars = [data.char, data.subChar];
	$data._speed = data.speed;
	$data._tTime = addInterval(turnGoing, TICK);
	$data.turnTime = data.turnTime;
	$data._turnTime = data.turnTime;
	$data._roundTime = data.roundTime;
	$data._turnSound = playSound("T" + data.speed);
	recordEvent('turnStart', {
		data: data
	});
};
$lib.Classic.turnGoing = function () {
	if (!$data.room) clearInterval($data._tTime);
	$data._turnTime -= TICK;
	$data._roundTime -= TICK;

	$stage.game.turnBar
		.width($data._timePercent())
		.html(($data._turnTime * 0.001).toFixed(1) + L['SECOND']);
	$stage.game.roundBar
		.width($data._roundTime / $data.room.time * 0.1 + "%")
		.html(($data._roundTime * 0.001).toFixed(1) + L['SECOND']);

	if (!$stage.game.roundBar.hasClass("round-extreme")) if ($data._roundTime <= 5000) $stage.game.roundBar.addClass("round-extreme");
};
$lib.Classic.turnEnd = function (id, data) {
	var $sc = $("<div>")
		.addClass("deltaScore")
		.html((data.score > 0) ? ("+" + (data.score - data.bonus)) : data.score);
	var $uc = $(".game-user-current");
	var hi;

	if ($data._turnSound) $data._turnSound.stop();
	addScore(id, data.score);
	clearInterval($data._tTime);
	if (data.ok) {
		checkFailCombo();
		clearTimeout($data._fail);
		$stage.game.here.hide();
		$stage.game.chain.html(++$data.chain);
		pushDisplay(data.value, data.mean, data.theme, data.wc);
	} else {
		checkFailCombo(id);
		$sc.addClass("lost");
		$(".game-user-current").addClass("game-user-bomb");
		$stage.game.here.hide();
		playSound('timeout');
	}
	if (data.hint) {
		clearTimeout($data._fail);
		data.hint = data.hint._id;
		hi = data.hint.indexOf($data._chars[0]);
		if (hi == -1) hi = data.hint.indexOf($data._chars[1]);

		if (MODE[$data.room.mode] == "KAP" || MODE[$data.room.mode] == "KAT") $stage.game.display.empty()
			.append($("<label>").css('color', "#AAAAAA").html(data.hint.slice(0, hi)))
			.append($("<label>").html(data.hint.slice(hi)));
		else $stage.game.display.empty()
			.append($("<label>").html(data.hint.slice(0, hi + 1)))
			.append($("<label>").css('color', "#AAAAAA").html(data.hint.slice(hi + 1)));
	}
	if (data.bonus) {
		mobile ? $sc.html("+" + (b.score - b.bonus) + "+" + b.bonus) : addTimeout(function () {
			var $bc = $("<div>")
				.addClass("deltaScore bonus")
				.html("+" + data.bonus);

			drawObtainedScore($uc, $bc);
		}, 500);
	}
	drawObtainedScore($uc, $sc).removeClass("game-user-current");
	updateScore(id, getScore(id));
};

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

$lib.Jaqwi.roundReady = function(data){
	var tv = L['jqTheme'] + ": " + L['theme_' + data.theme];
	
	clearBoard();
	$data._roundTime = $data.room.time * 1000;
	$data._fastTime = 10000;
	$stage.game.display.html(tv);
	$stage.game.items.hide();
	$stage.game.hints.show();
	$(".jjo-turn-time .graph-bar")
		.width("100%")
		.html(tv)
		.css('text-align', "center");
	drawRound(data.round);
	playSound('round_start');
	clearInterval($data._tTime);
};
$lib.Jaqwi.turnStart = function(data){
	$(".game-user-current").removeClass("game-user-current");
	$(".game-user-bomb").removeClass("game-user-bomb");
	if($data.room.game.seq.indexOf($data.id) >= 0) $stage.game.here.show();
	$stage.game.display.html($data._char = data.char);
	clearInterval($data._tTime);
	$data._tTime = addInterval(turnGoing, TICK);
	playBGM('jaqwi');
};
$lib.Jaqwi.turnGoing = function(){
	var $rtb = $stage.game.roundBar;
	var bRate;
	var tt;
	
	if(!$data.room) clearInterval($data._tTime);
	$data._roundTime -= TICK;
	
	tt = $data._spectate ? L['stat_spectate'] : ($data._roundTime*0.001).toFixed(1) + L['SECOND'];
	$rtb
		.width($data._roundTime/$data.room.time*0.1 + "%")
		.html(tt);
		
	if(!$rtb.hasClass("round-extreme")) if($data._roundTime <= $data._fastTime){
		bRate = $data.bgm.currentTime / $data.bgm.duration;
		if($data.bgm.paused) stopBGM();
		else playBGM('jaqwiF');
		$data.bgm.currentTime = $data.bgm.duration * bRate;
		$rtb.addClass("round-extreme");
	}
};
$lib.Jaqwi.turnHint = function(data){
	playSound('mission');
	pushHint(data.hint);
};
$lib.Jaqwi.turnEnd = function(id, data){
	var $sc = $("<div>").addClass("deltaScore").html("+" + data.score);
	var $uc = $("#game-user-" + id);

	if(data.giveup){
		$uc.addClass("game-user-bomb");
	}else if(data.answer){
		$stage.game.here.hide();
		$stage.game.display.html($("<label>").css('color', "#FFFF44").html(data.answer));
		stopBGM();
		playSound('horr');
	}else{
		// if(data.mean) turnHint(data);
		if(id == $data.id) $stage.game.here.hide();
		addScore(id, data.score);
		if($data._roundTime > 10000) $data._roundTime = 10000;
		drawObtainedScore($uc, $sc);
		updateScore(id, getScore(id)).addClass("game-user-current");
		playSound('success');
	}
};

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

$lib.Crossword.roundReady = function(data, spec){
	var turn = data.seq ? data.seq.indexOf($data.id) : -1;
	
	clearBoard(true);
	$(".jjoriping,.rounds,.game-body").addClass("cw");
	$data._roundTime = $data.room.time * 1000;
	$data._fastTime = 30000;
	$data.selectedRound = (turn == -1) ? 1 : (turn % $data.room.round + 1);
	$stage.game.items.hide();
	$stage.game.cwcmd.show().css('opacity', 0);
	drawRound($data.selectedRound);
	if(!spec) playSound('round_start');
	clearInterval($data._tTime);
};
$lib.Crossword.turnEnd = function(id, data){
	var $sc = $("<div>").addClass("deltaScore").html("+" + data.score);
	var $uc = $("#game-user-" + id);
	var $cr;
	var key;
	
	if(data.score){
		key = data.pos.join(',');
		if(id == $data.id){
			$stage.game.cwcmd.css('opacity', 0);
			playSound('success');
		}else{
			if($data._sel) if(data.pos.join(',') == $data._sel.join(',')) $stage.game.cwcmd.css('opacity', 0);
			playSound('mission');
		}
		$data._bdb[key][4] = data.value;
		$data._bdb[key][5] = id;
		if(data.pos[0] == $data.selectedRound - 1) $lib.Crossword.drawDisplay();
		else{
			$cr = $($stage.game.round.children("label").get(data.pos[0])).addClass("round-effect");
			addTimeout(function(){ $cr.removeClass("round-effect"); }, 800);
		}
		addScore(id, data.score);
		updateScore(id, getScore(id));
		drawObtainedScore($uc, $sc);
	}else{
		stopBGM();
		$stage.game.round.empty();
		playSound('horr');
	}
};
$lib.Crossword.drawDisplay = function(){
	var CELL = 100 / 8;
	var board = $data._boards[$data.selectedRound - 1];
	var $pane = $stage.game.display.empty();
	var $bar;
	var i, j, x, y, vert, len, word, key;
	var $w = {};
	
	for(i in board){
		x = Number(board[i][0]);
		y = Number(board[i][1]);
		vert = board[i][2] == "1";
		len = Number(board[i][3]);
		word = board[i][4];
		$pane.append($bar = $("<div>").addClass("cw-bar")
			.attr('id', "cw-" + x + "-" + y + "-" + board[i][2])
			.css({
				top: y * CELL + "%", left: x * CELL + "%",
				width: (vert ? 1 : len) * CELL + "%",
				height: (vert ? len : 1) * CELL + "%"
			})
		);
		if(word) $bar.addClass("cw-open");
		if(board[i][5] == $data.id) $bar.addClass("cw-my-open");
		else $bar.on('click', $lib.Crossword.onBar).on('mouseleave', $lib.Crossword.onSwap);
		for(j=0; j<len; j++){
			key = x + "-" + y;
			
			if(word) $w[key] = word.charAt(j);
			$bar.append($("<div>").addClass("cw-cell")
				.attr('id', "cwc-" + key)
				.html($w[key] || "")
			);
			if(vert) y++; else x++;
		}
	}
};
$lib.Crossword.onSwap = function(e){
	$stage.game.display.prepend($(e.currentTarget));
};
$lib.Crossword.onRound = function(e){
	var round = $(e.currentTarget).html().charCodeAt(0) - 9311;
	
	drawRound($data.selectedRound = round);
	$(".rounds label").on('click', $lib.Crossword.onRound);
	$lib.Crossword.drawDisplay();
};
$lib.Crossword.onBar = function(e){
	var $bar = $(e.currentTarget);
	var pos = $bar.attr('id').slice(3).split('-');
	var data = $data._means[$data.selectedRound - 1][pos.join(',')];
	var vert = data.dir == "1";
	
	$stage.game.cwcmd.css('opacity', 1);
	$data._sel = [ $data.selectedRound - 1, pos[0], pos[1], pos[2] ];
	$(".cw-q-head").html(L[vert ? 'cwVert' : 'cwHorz'] + data.len + L['cwL']);
	$("#cw-q-input").val("").focus();
	$(".cw-q-body").html(processWord("★", data.mean, data.theme, data.type.split(',')));
};
$lib.Crossword.turnStart = function(data, spec){
	var i, j;
	
	$data._bdb = {};
	$data._boards = data.boards;
	$data._means = data.means;
	for(i in data.boards){
		for(j in data.boards[i]){
			$data._bdb[[ i, data.boards[i][j][0], data.boards[i][j][1], data.boards[i][j][2] ].join(',')] = data.boards[i][j];
		}
	}
	$(".rounds label").on('click', $lib.Crossword.onRound);
	$lib.Crossword.drawDisplay();
	clearInterval($data._tTime);
	$data._tTime = addInterval(turnGoing, TICK);
	playBGM('jaqwi');
};
$lib.Crossword.turnGoing = $lib.Jaqwi.turnGoing;
$lib.Crossword.turnHint = function(data){
	playSound('fail');
};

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

$lib.Typing.roundReady = function (data) {
	var i, len = $data.room.game.title.length;
	var $l;

	$data._chatter = mobile ? $stage.game.hereText : $stage.talk;
	clearBoard();
	$data._round = data.round;
	$data._roundTime = $data.room.time * 1000;
	$data._fastTime = 10000;
	$data._list = data.list.concat(data.list);
	$data.chain = 0;
	drawList();
	drawRound(data.round);
	playSound('round_start');
	recordEvent('roundReady', { data: data });
};
function onSpace(e) {
	if (e.keyCode == 32) {
		$stage.chatBtn.trigger('click');
		e.preventDefault();
	}
}
function drawList() {
	var wl = $data._list.slice($data.chain);
	var lv = $data.room.opts.proverb ? 1 : 5;
	var pts = "";
	var w0l = wl[0].length;

	if (w0l >= 20) pts = "18px";
	if (w0l >= 50) pts = "15px";
	$stage.game.display.css('font-size', pts);
	wl[0] = "<label style='color: #FFFF44;'>" + wl[0] + "</label>";
	$stage.game.display.html(wl.slice(0, lv).join(' '));
	$stage.game.chain.show().html($data.chain);
	$(".jjo-turn-time .graph-bar")
		.width("100%")
		.html(wl.slice(lv, 2 * lv).join(' '))
		.css({ 'text-align': "center", 'background-color': "#70712D" });
}
$lib.Typing.spaceOn = function () {
	if ($data.room.opts.proverb) return;
	$data._spaced = true;
	$("body").on('keydown', "#" + $data._chatter.attr('id'), onSpace);
};
$lib.Typing.spaceOff = function () {
	delete $data._spaced;
	$("body").off('keydown', "#" + $data._chatter.attr('id'), onSpace);
};
$lib.Typing.turnStart = function (data) {
	if (!$data._spectate) {
		$stage.game.here.show();
		if (mobile) $stage.game.hereText.val("").focus();
		else $stage.talk.val("").focus();
		$lib.Typing.spaceOn();
	}
	ws.onmessage = _onMessage;
	clearInterval($data._tTime);
	clearTrespasses();
	$data._tTime = addInterval(turnGoing, TICK);
	$data._roundTime = data.roundTime;
	playBGM('jaqwi');
	recordEvent('turnStart', {
		data: data
	});
};
$lib.Typing.turnGoing = $lib.Jaqwi.turnGoing;
$lib.Typing.turnEnd = function (id, data) {
	var $sc = $("<div>")
		.addClass("deltaScore")
		.html("+" + data.score);
	var $uc = $("#game-user-" + id);

	if (data.error) {
		if (!id || $data.id == id) {
			$data.chain++;
			drawList();
			playSound('fail');
		}
		if (id && data.score) {
			$sc.html(data.score).addClass("lost");
			addScore(id, data.score);
			drawObtainedScore($uc, $sc);
			updateScore(id, getScore(id));
		}
	} else if (data.ok) {
		if ($data.id == id) {
			$data.chain++;
			drawList();
			playSound('mission');
			pushHistory(data.value, data.mean || "", data.theme, data.wc);
		} else if ($data._spectate) {
			playSound('mission');
		}
		addScore(id, data.score);
		drawObtainedScore($uc, $sc);
		updateScore(id, getScore(id));
	} else {
		clearInterval($data._tTime);
		$lib.Typing.spaceOff();
		$stage.game.here.hide();
		stopBGM();
		playSound('horr');
		addTimeout(drawSpeed, 1000, data.speed);
		if ($data._round < $data.room.round) restGoing(10);
	}
};
function restGoing(rest) {
	$(".jjo-turn-time .graph-bar")
		.html(rest + L['afterRun']);
	if (rest > 0) addTimeout(restGoing, 1000, rest - 1);
}
function drawSpeed(table) {
	var i;

	for (i in table) {
		$("#game-user-" + i + " .game-user-score").empty()
			.append($("<div>").css({ 'float': "none", 'color': "#4444FF", 'text-align': "center" }).html(table[i] + "<label style='font-size: 11px;'>" + L['kpm'] + "</label>"));
	}
}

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

$lib.Hunmin.roundReady = function (data) {
	var i, len = $data.room.game.title.length;
	var $l;

	clearBoard();
	$data._roundTime = $data.room.time * 1000;
	$stage.game.display.html($data._char = "&lt;" + data.theme + "&gt;");
	$stage.game.chain.show().html($data.chain = 0);
	if ($data.room.opts.mission) {
		$stage.game.items.show().css('opacity', 1).html($data.mission = data.mission);
	}
	drawRound(data.round);
	playSound('round_start');
	recordEvent('roundReady', { data: data });
};
$lib.Hunmin.turnStart = function (data) {
	$data.room.game.turn = data.turn;
	if (data.seq) $data.room.game.seq = data.seq;
	$data._tid = $data.room.game.seq[data.turn];
	if ($data._tid.robot) $data._tid = $data._tid.id;
	data.id = $data._tid;

	$stage.game.display.html($data._char);
	$("#game-user-" + data.id).addClass("game-user-current");
	if (!$data._replay) {
		$stage.game.here.css('display', (data.id == $data.id) ? "block" : "none");
		if (data.id == $data.id) {
			if (mobile) $stage.game.hereText.val("").focus();
			else $stage.talk.focus();
		}
	}
	$stage.game.items.html($data.mission = data.mission);

	ws.onmessage = _onMessage;
	clearInterval($data._tTime);
	clearTrespasses();
	$data._chars = [data.char, data.subChar];
	$data._speed = data.speed;
	$data._tTime = addInterval(turnGoing, TICK);
	$data.turnTime = data.turnTime;
	$data._turnTime = data.turnTime;
	$data._roundTime = data.roundTime;
	$data._turnSound = playSound("T" + data.speed);
	recordEvent('turnStart', {
		data: data
	});
};
$lib.Hunmin.turnGoing = $lib.Classic.turnGoing;
$lib.Hunmin.turnEnd = function (id, data) {
	var $sc = $("<div>")
		.addClass("deltaScore")
		.html((data.score > 0) ? ("+" + (data.score - data.bonus)) : data.score);
	var $uc = $(".game-user-current");
	var hi;

	$data._turnSound.stop();
	addScore(id, data.score);
	clearInterval($data._tTime);
	if (data.ok) {
		clearTimeout($data._fail);
		$stage.game.here.hide();
		$stage.game.chain.html(++$data.chain);
		pushDisplay(data.value, data.mean, data.theme, data.wc);
	} else {
		$sc.addClass("lost");
		$(".game-user-current").addClass("game-user-bomb");
		$stage.game.here.hide();
		playSound('timeout');
	}
	if (data.hint) {
		clearTimeout($data._fail);
		data.hint = data.hint._id;
		hi = data.hint.indexOf($data._chars[0]);
		if (hi == -1) hi = data.hint.indexOf($data._chars[1]);

		$stage.game.display.empty()
			.append($("<label>").html(data.hint.slice(0, hi + 1)))
			.append($("<label>").css('color', "#AAAAAA").html(data.hint.slice(hi + 1)));
	}
	if (data.bonus) {
		mobile ? $sc.html("+" + (b.score - b.bonus) + "+" + b.bonus) : addTimeout(function () {
			var $bc = $("<div>")
				.addClass("deltaScore bonus")
				.html("+" + data.bonus);

			drawObtainedScore($uc, $bc);
		}, 500);
	}
	drawObtainedScore($uc, $sc).removeClass("game-user-current");
	updateScore(id, getScore(id));
};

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

$lib.Daneo.roundReady = function (data) {
	var i, len = $data.room.game.title.length;
	var $l;

	clearBoard();
	$data._roundTime = $data.room.time * 1000;
	$stage.game.display.html($data._char = "&lt;" + (L['theme_' + data.theme]) + "&gt;");
	$stage.game.chain.show().html($data.chain = 0);
	if ($data.room.opts.mission) {
		$stage.game.items.show().css('opacity', 1).html($data.mission = data.mission);
	}
	drawRound(data.round);
	playSound('round_start');
	recordEvent('roundReady', { data: data });
};
$lib.Daneo.turnStart = function (data) {
	$data.room.game.turn = data.turn;
	if (data.seq) $data.room.game.seq = data.seq;
	$data._tid = $data.room.game.seq[data.turn];
	if ($data._tid.robot) $data._tid = $data._tid.id;
	data.id = $data._tid;

	$stage.game.display.html($data._char);
	$("#game-user-" + data.id).addClass("game-user-current");
	if (!$data._replay) {
		$stage.game.here.css('display', (data.id == $data.id) ? "block" : "none");
		if (data.id == $data.id) {
			if (mobile) $stage.game.hereText.val("").focus();
			else $stage.talk.focus();
		}
	}
	$stage.game.items.html($data.mission = data.mission);

	ws.onmessage = _onMessage;
	clearInterval($data._tTime);
	clearTrespasses();
	$data._chars = [data.char, data.subChar];
	$data._speed = data.speed;
	$data._tTime = addInterval(turnGoing, TICK);
	$data.turnTime = data.turnTime;
	$data._turnTime = data.turnTime;
	$data._roundTime = data.roundTime;
	$data._turnSound = playSound("T" + data.speed);
	recordEvent('turnStart', {
		data: data
	});
};
$lib.Daneo.turnGoing = $lib.Classic.turnGoing;
$lib.Daneo.turnEnd = function (id, data) {
	var $sc = $("<div>")
		.addClass("deltaScore")
		.html((data.score > 0) ? ("+" + (data.score - data.bonus)) : data.score);
	var $uc = $(".game-user-current");
	var hi;

	$data._turnSound.stop();
	addScore(id, data.score);
	clearInterval($data._tTime);
	if (data.ok) {
		clearTimeout($data._fail);
		$stage.game.here.hide();
		$stage.game.chain.html(++$data.chain);
		pushDisplay(data.value, data.mean, data.theme, data.wc);
	} else {
		$sc.addClass("lost");
		$(".game-user-current").addClass("game-user-bomb");
		$stage.game.here.hide();
		playSound('timeout');
	}
	if (data.hint) {
		clearTimeout($data._fail);
		data.hint = data.hint._id;
		hi = data.hint.indexOf($data._chars[0]);
		if (hi == -1) hi = data.hint.indexOf($data._chars[1]);

		$stage.game.display.empty()
			.append($("<label>").html(data.hint.slice(0, hi + 1)))
			.append($("<label>").css('color', "#AAAAAA").html(data.hint.slice(hi + 1)));
	}
	if (data.bonus) {
		mobile ? $sc.html("+" + (b.score - b.bonus) + "+" + b.bonus) : addTimeout(function () {
			var $bc = $("<div>")
				.addClass("deltaScore bonus")
				.html("+" + data.bonus);

			drawObtainedScore($uc, $bc);
		}, 500);
	}
	drawObtainedScore($uc, $sc).removeClass("game-user-current");
	updateScore(id, getScore(id));
};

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

$lib.Sock.roundReady = function (data, spec) {
	var turn = data.seq ? data.seq.indexOf($data.id) : -1;

	clearBoard(true);
	$data._relay = true;
	$(".jjoriping,.rounds,.game-body").addClass("cw");
	$data._va = [];
	$data._lang = RULE[MODE[$data.room.mode]].lang;
	$data._board = data.board;
	$data._answers = data.answers || null;

	$data._maps = [];
	$data._roundTime = $data.room.time * 1000;
	$data._fastTime = 10000;
	$stage.game.items.hide();
	$stage.game.bb.show();
	$lib.Sock.drawDisplay();
	drawRound(data.round);
	if (!spec) playSound('round_start');
	clearInterval($data._tTime);
};
$lib.Sock.turnEnd = function (id, data) {
	var $sc = $("<div>").addClass("deltaScore").html("+" + data.score);
	var $uc = $("#game-user-" + id);
	var key;
	var i, j, l;

	if (data.score) {
		key = data.value;
		l = key.length;
		$data._maps.push(key);
		for (i = 0; i < l; i++) {
			$data._board = $data._board.replace(key.charAt(i), "　");
		}
		if (id == $data.id) {
			playSound('success');
		} else {
			playSound('mission');
		}
		$lib.Sock.drawDisplay();
		addScore(id, data.score);
		updateScore(id, getScore(id));
		drawObtainedScore($uc, $sc);
	} else {
		stopBGM();
		$data._relay = false;
		playSound('horr');
	}
};
$lib.Sock.drawMaps = function () {
	var i;

	$stage.game.bb.empty();

	if ($data._answers) {
		$data._answers.forEach(function (item) {
			var isFound = $data._maps.includes(item);
			$stage.game.bb.append($word(item, isFound));
		});
	}
	else {
		$data._maps.sort(function (a, b) { return b.length - a.length; }).forEach(function (item) {
			$stage.game.bb.append($word(item, true));
		});
	}
	function $word(text, isFound) {
		var $R = $("<div>").addClass("bb-word");
		var i, len = text.length;
		var $c;
		var charToShow;

		for (i = 0; i < len; i++) {
			charToShow = text.charAt(i);
			$c = $("<div>").addClass("bb-char");
			if ($data._answers && !isFound && i > 0) {
				charToShow = "？";
				$c.css('color', 'rgba(255, 255, 255, 0.4)');
			}

			$c.html(charToShow);
			$R.append($c);
		}
		return $R;
	}
};
$lib.Sock.drawDisplay = function () {
	var $a = $("<div>").css('height', "100%"), $c;
	var va = $data._board.split("");
	var big = !!($data.room && $data.room.opts && $data.room.opts.bigboard);
	var cols = ($data._lang == "ko") ? (big ? 10 : 8) : (big ? 12 : 10);
	var size = (100 / cols) + "%";

	va.forEach(function (item, index) {
		$a.append($c = $("<div>").addClass("sock-char sock-" + item).css({ width: size, height: size }).html(item));
		if ($data._va[index] && $data._va[index] != item) {
			$c.html($data._va[index]).addClass("sock-picked").animate({ 'opacity': 0 }, 500);
		}
	});
	$data._va = va;
	$stage.game.display.empty().append($a);
	$lib.Sock.drawMaps();
};
$lib.Sock.turnStart = function (data, spec) {
	var i, j;

	clearInterval($data._tTime);
	$data._tTime = addInterval(turnGoing, TICK);
	playBGM('jaqwi');
};
$lib.Sock.turnGoing = $lib.Jaqwi.turnGoing;
$lib.Sock.turnHint = function (data) {
	playSound('fail');
};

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

$lib.Moqwi.roundReady = function (data) {
    var tv = L['jqTheme'] + ": " + L['theme_' + data.theme];

    clearBoard();
    $data._roundTime = $data.room.time * 1000;
    $data._fastTime = 10000;
    $stage.game.display.html(tv);
    $stage.game.items.hide();
    $stage.game.hints.show();
    $(".jjo-turn-time .graph-bar")
        .width("100%")
        .html(tv)
        .css('text-align', "center");
    drawRound(data.round);
    playSound('round_start');
    clearInterval($data._tTime);
};
$lib.Moqwi.turnStart = function (data) {
    $(".game-user-current").removeClass("game-user-current");
    $(".game-user-bomb").removeClass("game-user-bomb");
    if ($data.room.game.seq.indexOf($data.id) >= 0) $stage.game.here.show();
    $stage.game.display.html($data._char = data.char);
    clearInterval($data._tTime);
    $data._tTime = addInterval(turnGoing, TICK);
    playBGM('jaqwi');
};
$lib.Moqwi.turnGoing = function () {
    var $rtb = $stage.game.roundBar;
    var bRate;
    var tt;

    if (!$data.room) clearInterval($data._tTime);
    $data._roundTime -= TICK;

    tt = $data._spectate ? L['stat_spectate'] : ($data._roundTime * 0.001).toFixed(1) + L['SECOND'];
    $rtb
        .width($data._roundTime / $data.room.time * 0.1 + "%")
        .html(tt);

    if (!$rtb.hasClass("round-extreme")) if ($data._roundTime <= $data._fastTime) {
        bRate = $data.bgm.currentTime / $data.bgm.duration;
        if ($data.bgm.paused) stopBGM();
        else playBGM('jaqwiF');
        $data.bgm.currentTime = $data.bgm.duration * bRate;
        $rtb.addClass("round-extreme");
    }
};
$lib.Moqwi.turnHint = function (data) {
    playSound('mission');
    pushHint(data.hint);
};
$lib.Moqwi.turnEnd = function (id, data) {
    var $sc = $("<div>").addClass("deltaScore").html("+" + data.score);
    var $uc = $("#game-user-" + id);

    if (data.giveup) {
        $uc.addClass("game-user-bomb");
    } else if (data.answer) {
        $stage.game.here.hide();
        $stage.game.display.html($("<label>").css('color', "#FFFF44").html(data.answer));
        stopBGM();
        playSound('horr');
    } else {
        // if(data.mean) turnHint(data);
        if (id == $data.id) $stage.game.here.hide();
        addScore(id, data.score);
        if ($data._roundTime > 10000) $data._roundTime = 10000;
        drawObtainedScore($uc, $sc);
        updateScore(id, getScore(id)).addClass("game-user-current");
        playSound('success');
    }
};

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

$lib.All.roundReady = function (data) {
    var i, len = $data.room.game.title.length;
    var $l;

    clearBoard();
    $data._roundTime = $data.room.time * 1000;
    $stage.game.display.html($data._char = "&lt;" + (L['theme_' + data.theme]) + "&gt;");
    $stage.game.chain.show().html($data.chain = 0);
    if ($data.room.opts.mission) {
        $stage.game.items.show().css('opacity', 1).html($data.mission = data.mission);
    }
    drawRound(data.round);
    playSound('round_start');
    recordEvent('roundReady', { data: data });
};
$lib.All.turnStart = function (data) {
    $data.room.game.turn = data.turn;
    if (data.seq) $data.room.game.seq = data.seq;
    $data._tid = $data.room.game.seq[data.turn];
    if ($data._tid.robot) $data._tid = $data._tid.id;
    data.id = $data._tid;

    $stage.game.display.html($data._char);
    $("#game-user-" + data.id).addClass("game-user-current");
    if (!$data._replay) {
        $stage.game.here.css('display', (data.id == $data.id) ? "block" : "none");
        if (data.id == $data.id) {
            if (mobile) $stage.game.hereText.val("").focus();
            else $stage.talk.focus();
        }
    }
    $stage.game.items.html($data.mission = data.mission);

    ws.onmessage = _onMessage;
    clearInterval($data._tTime);
    clearTrespasses();
    $data._chars = [data.char, data.subChar];
    $data._speed = data.speed;
    $data._tTime = addInterval(turnGoing, TICK);
    $data.turnTime = data.turnTime;
    $data._turnTime = data.turnTime;
    $data._roundTime = data.roundTime;
    $data._turnSound = playSound("T" + data.speed);
    recordEvent('turnStart', {
        data: data
    });
};
$lib.All.turnGoing = function () {
    if (!$data.room) clearInterval($data._tTime);
    $data._turnTime -= TICK;
    $data._roundTime -= TICK;

    $stage.game.turnBar
        .width($data._timePercent())
        .html(($data._turnTime * 0.001).toFixed(1) + L['SECOND']);
    $stage.game.roundBar
        .width($data._roundTime / $data.room.time * 0.1 + "%")
        .html(($data._roundTime * 0.001).toFixed(1) + L['SECOND']);

    if (!$stage.game.roundBar.hasClass("round-extreme")) if ($data._roundTime <= 5000) $stage.game.roundBar.addClass("round-extreme");
};
$lib.All.turnEnd = function (id, data) {
    var $sc = $("<div>")
        .addClass("deltaScore")
        .html((data.score > 0) ? ("+" + (data.score - data.bonus)) : data.score);
    var $uc = $(".game-user-current");
    var hi;

    $data._turnSound.stop();
    addScore(id, data.score);
    clearInterval($data._tTime);
    if (data.ok) {
        clearTimeout($data._fail);
        $stage.game.here.hide();
        $stage.game.chain.html(++$data.chain);
        pushDisplay(data.value, data.mean, data.theme, data.wc);
    } else {
        $sc.addClass("lost");
        $(".game-user-current").addClass("game-user-bomb");
        $stage.game.here.hide();
        playSound('timeout');
    }
    if (data.hint) {
        clearTimeout($data._fail);
        data.hint = data.hint._id;
        hi = data.hint.indexOf($data._chars[0]);
        if (hi == -1) hi = data.hint.indexOf($data._chars[1]);

        $stage.game.display.empty()
            .append($("<label>").html(data.hint.slice(0, hi + 1)))
            .append($("<label>").css('color', "#AAAAAA").html(data.hint.slice(hi + 1)));
    }
    if (data.bonus) {
        mobile ? $sc.html("+" + (b.score - b.bonus) + "+" + b.bonus) : addTimeout(function () {
            var $bc = $("<div>")
                .addClass("deltaScore bonus")
                .html("+" + data.bonus);

            drawObtainedScore($uc, $bc);
        }, 500);
    }
    drawObtainedScore($uc, $sc).removeClass("game-user-current");
    updateScore(id, getScore(id));
};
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

$lib.Speedquiz = {};

function resetQuestionDisplay() {
	$stage.game.display.css('font-size', "");
}

function fitQuestionDisplay() {
	var $display = $stage.game.display;
	var display = $display.get(0);
	var fontSize = 20;
	var minFontSize = 12;

	$display.css('font-size', fontSize + "px");
	while (display && display.scrollWidth > display.clientWidth && fontSize > minFontSize) {
		fontSize--;
		$display.css('font-size', fontSize + "px");
	}
}

$lib.Speedquiz.roundReady = function (data) {
	var tv = L['sqTheme'] + ": " + L['speedquiz_' + data.topic];

	clearBoard();
	resetQuestionDisplay();
	$data._roundTime = $data.room.time * 1000;
	$data._fastTime = 10000;
	$stage.game.display.html(tv);
	$stage.game.items.hide();
	$stage.game.hints.show();
	$(".jjo-turn-time .graph-bar")
		.width("100%")
		.html(tv)
		.css('text-align', "center");
	drawRound(data.round);
	playSound('round_start');
	clearInterval($data._tTime);
};

$lib.Speedquiz.turnStart = function (data) {
	$(".game-user-current").removeClass("game-user-current");
	$(".game-user-bomb").removeClass("game-user-bomb");
	$stage.game.here.css('display', ($data.room.game.seq.indexOf($data.id) >= 0) ? "block" : "none");
	if ($data.room.game.seq.indexOf($data.id) >= 0) {
		if (mobile) $stage.game.hereText.val("").focus();
		else $stage.talk.focus();
	}

	var qVal = data.question;
	$stage.game.display.html($data._question = qVal);
	fitQuestionDisplay();

	clearInterval($data._tTime);
	$data._tTime = addInterval(turnGoing, TICK);
	playBGM('jaqwi');
};

$lib.Speedquiz.turnGoing = function () {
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

$lib.Speedquiz.turnHint = function (data) {
	playSound('mission');
	pushHint(data.hint);
};

$lib.Speedquiz.turnEnd = function (id, data) {
	var $sc = $("<div>").addClass("deltaScore").html("+" + data.score);
	var $uc = $("#game-user-" + id);

	if (data.giveup) {
		$uc.addClass("game-user-bomb");
	} else if (data.answer) {
		$stage.game.here.hide();
		resetQuestionDisplay();
		$stage.game.display.html($("<label>").css('color', "#FFFF44").html(data.answer));
		stopBGM();
		playSound('horr');
	} else {
		if (id == $data.id) $stage.game.here.hide();
		addScore(id, data.score);
		if ($data._roundTime > 10000) $data._roundTime = 10000;
		drawObtainedScore($uc, $sc);
		updateScore(id, getScore(id)).addClass("game-user-current");
		playSound('success');
	}
};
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

var PQ_SEND_INTERVAL = 30;
var PQ_PATH_MAX = 64;
var PQ_HISTORY_MAX = 50;

function sendPictureQuiz(data) {
    flushPath();
    send('pictureQuiz', data);
}

function flushPath() {
    var my = $data.pq;

    clearTimeout(my.pathTimer);
    my.pathTimer = null;
    if (!my.path.length) return;
    send('pictureQuiz', {
        eventtype: "mousemove",
        path: my.path
    });
    my.path = [];
}

function pushPath(pos) {
    var my = $data.pq;

    my.path.push(pos);
    if (my.path.length >= PQ_PATH_MAX) flushPath();
    else if (!my.pathTimer) my.pathTimer = setTimeout(flushPath, PQ_SEND_INTERVAL);
}

function listener(event) {
    if ($data.pq.myturn) {
        switch (event.type) {
            case "mousedown":
            case "touchstart":
                event.preventDefault();
                var downPos = getMousePos(event);
                $data.pq.drawing = true;
                $lib.PictureQuiz.initDraw(downPos);
                sendPictureQuiz({
                    eventtype: "mousedown",
                    pos: downPos
                });
                break;
            case "mousemove":
            case "touchmove":
                if (event.type === "mousemove" && !event.buttons) break;
                if (event.type === "touchmove") event.preventDefault();
                if (!$data.pq.drawing) break;
                var pos = getMousePos(event);
                if (pos.X === $data.pq.pos.X && pos.Y === $data.pq.pos.Y) break;
                $lib.PictureQuiz.draw(pos);
                pushPath(pos);
                break;
            case "mouseup":
            case "touchend":
            case "touchcancel":
            case "mouseleave":
                if (!$data.pq.drawing) break;
                $data.pq.drawing = false;
                $lib.PictureQuiz.finishDraw();
                sendPictureQuiz({
                    eventtype: "mouseup"
                });
                break;
        }
    }
}

$lib.PictureQuiz.saveHistory = function () {
    var my = $data.pq;

    if (!my.history) return;
    my.history.push(my.ctx.getImageData(0, 0, my.canvas.width, my.canvas.height));
    if (my.history.length > PQ_HISTORY_MAX) my.history.shift();
};

$lib.PictureQuiz.undo = function () {
    var my = $data.pq;
    var prev = my.history && my.history.pop();

    if (!prev) return;
    my.pos.drawable = false;
    my.ctx.beginPath();
    my.ctx.putImageData(prev, 0, 0);
};

$lib.PictureQuiz.initDraw = function (pos) {
    var my = $data.pq;
    if (!my.pos.drawable) $lib.PictureQuiz.saveHistory();
    my.ctx.beginPath();
    my.pos.drawable = true;
    my.pos.X = pos.X;
    my.pos.Y = pos.Y;
    my.ctx.moveTo(my.pos.X, my.pos.Y);
    my.ctx.lineJoin = 'round';
    my.ctx.lineCap = 'round';
    my.ctx.lineTo(my.pos.X + 0.01, my.pos.Y + 0.01);
    my.ctx.stroke();
    my.ctx.beginPath();
    my.ctx.moveTo(my.pos.X, my.pos.Y);
};

$lib.PictureQuiz.draw = function (pos) {
    var my = $data.pq;
    if (my.pos.drawable) {
        var startX = my.pos.X;
        var startY = my.pos.Y;
        var dx = pos.X - startX;
        var dy = pos.Y - startY;
        var distance = Math.sqrt(dx * dx + dy * dy);
        var steps = Math.max(1, Math.min(18, Math.ceil(distance / 1.2)));
        var i, t, ix, iy, midX, midY;

        for (i = 1; i <= steps; i++) {
            t = i / steps;
            ix = startX + dx * t;
            iy = startY + dy * t;
            midX = (my.pos.X + ix) / 2;
            midY = (my.pos.Y + iy) / 2;

            my.ctx.quadraticCurveTo(my.pos.X, my.pos.Y, midX, midY);
            my.pos.X = ix;
            my.pos.Y = iy;
        }
        my.ctx.stroke();
    }
};

$lib.PictureQuiz.finishDraw = function () {
    var my = $data.pq;
    if (my.pos.drawable) {
        my.ctx.lineTo(my.pos.X, my.pos.Y);
        my.ctx.stroke();
    }
    my.pos.drawable = false;
    my.pos.X = -1;
    my.pos.Y = -1;
};

$lib.PictureQuiz.clearAll = function () {
    var my = $data.pq;
    $lib.PictureQuiz.saveHistory();
    my.ctx.fillStyle = "#fff";
    my.ctx.fillRect(0, 0, canvas.width, canvas.height);
};

$lib.PictureQuiz.setColor = function (c) {
    var my = $data.pq;
    var color;

    if (/^#[0-9a-f]{6}$/i.test(c)) color = c;
    else if (/^[a-z]+$/.test(c)) color = $(".pqColor[color=" + c + "]").css("background-color");
    my.ctx.strokeStyle = color || "#000000";
};

$lib.PictureQuiz.setWidth = function (c) {
    var my = $data.pq;
    my.ctx.lineWidth = c * 3;
};

function getMousePos(evt) {
    var rect = $data.pq.canvas.getBoundingClientRect();
    var point = evt;

    if (evt.touches && evt.touches.length) point = evt.touches[0];
    else if (evt.changedTouches && evt.changedTouches.length) point = evt.changedTouches[0];

    return {
        X: Math.round((point.clientX - rect.left) * 10) / 10,
        Y: Math.round((point.clientY - rect.top) * 10) / 10
    };
}

$lib.PictureQuiz.roundReady = function (data) {
    var tv = L['jqTheme'] + ": " + L['theme_' + data.theme];
    var turnPlayer = $data.room.game.seq[data.turn];
    var turnPlayerId = (turnPlayer && typeof turnPlayer === 'object') ? turnPlayer.id : turnPlayer;
    var myturn = $data.id == turnPlayerId;

    clearBoard(true);
    $(".jjoriping,.rounds,.game-body").addClass("pq");
    $data._roundTime = $data.room.time * 1000;
    $data._fastTime = 10000;
    $stage.game.display.html($("<div id='PQBar'>" + tv + "</div>"));
    $stage.game.display.append($("<canvas id='PQCanvas' width='298' height='250'></canvas>"));
    $stage.game.items.hide();
    $stage.game.hints.hide();
    drawRound(data.round);
    playSound('round_start');
    clearInterval($data._tTime);
    $(".pqcmd").show().css('opacity', 1).css('visibility', 'hidden');

    $(".pqColor, #pq-custom-pick").removeClass("pqSelected");
    $(".pqWidth").removeClass("pqSelected");
    $(".pqColor[color=black]").addClass("pqSelected");
    $(".pqWidth[width=1]").addClass("pqSelected");
    $(".game-user-pqturn").remove();
    $("#game-user-" + turnPlayerId).append('<div class="game-user-pqturn">술래</div>');
    if ($data.box && $data.box.hasOwnProperty("pkg_specialpalette")) {
        $(".pqNoSpecialColorList").hide();
        $(".pqSpecialColorList").show();
    } else {
        $(".pqNoSpecialColorList").show();
        $(".pqSpecialColorList").hide();
    }
    if (myturn) {
        $(".pqcmd").css('visibility', 'visible');
        $(".pqColor").off("click");
        $(".pqWidth").off("click");
        $(".pqColor").click(function () {
            $(".pqColor, #pq-custom-pick").removeClass("pqSelected");
            $(this).addClass("pqSelected");
            $lib.PictureQuiz.setColor($(this).attr("color"));
            sendPictureQuiz({
                eventtype: "setColor",
                color: $(this).attr("color")
            });
        });
        $("#pq-custom-pick").off("click").on("click", function () {
            $("#pq-custom-color").trigger("click");
        });
        $("#pq-custom-color").off("change").on("change", function () {
            var hex = String(this.value || "").toLowerCase();

            if (!/^#[0-9a-f]{6}$/.test(hex)) return;
            $(".pqColor").removeClass("pqSelected");
            $("#pq-custom-pick").addClass("pqSelected")[0].style.setProperty("--pq-custom", hex);
            $lib.PictureQuiz.setColor(hex);
            sendPictureQuiz({
                eventtype: "setColor",
                color: hex
            });
        });
        $(".pqWidth").click(function () {
            $(".pqWidth").removeClass("pqSelected");
            $(this).addClass("pqSelected");
            $lib.PictureQuiz.setWidth($(this).attr("width"));
            sendPictureQuiz({
                eventtype: "setWidth",
                width: $(this).attr("width")
            });
        });
    } else {
        $(".pqcmd").css('visibility', 'hidden');
        $(".pqColor").off("click");
        $(".pqWidth").off("click");
        $("#pq-custom-pick").off("click");
        $("#pq-custom-color").off("change");
    }
    $("#pq_clear").off("click");
    $("#pq_clear").click(function () {
        if (myturn) {
            $lib.PictureQuiz.clearAll();
            sendPictureQuiz({
                eventtype: "clearall"
            });
        }
    });
    $("#pq_undo").off("click");
    $("#pq_undo").click(function () {
        if (!myturn || $data.pq.drawing || !$data.pq.history.length) return;
        $lib.PictureQuiz.undo();
        sendPictureQuiz({
            eventtype: "undo"
        });
    });
    if ($data.pq) clearTimeout($data.pq.pathTimer);
    $data.pq = {};
    $data.pq.myturn = myturn;
    $data.pq.drawing = false;
    $data.pq.path = [];
    $data.pq.pathTimer = null;
    $data.pq.canvas = canvas = document.getElementById("PQCanvas");
    $data.pq.ctx = ctx = canvas.getContext("2d", { willReadFrequently: true });
    $data.pq.ctx.imageSmoothingEnabled = true;
    $data.pq.ctx.lineWidth = 3;
    $lib.PictureQuiz.clearAll();
    $data.pq.history = [];
    $data.pq.pos = {
        drawable: false,
        x: -1,
        y: -1
    };
    canvas.addEventListener('mousedown', listener);
    canvas.addEventListener('mousemove', listener);
    canvas.addEventListener('mouseup', listener);
    canvas.addEventListener('mouseleave', listener);
    canvas.addEventListener('touchstart', listener);
    canvas.addEventListener('touchmove', listener);
    canvas.addEventListener('touchend', listener);
    canvas.addEventListener('touchcancel', listener);
    document.removeEventListener('mouseup', listener);
    document.removeEventListener('touchend', listener);
    document.removeEventListener('touchcancel', listener);
    document.addEventListener('mouseup', listener);
    document.addEventListener('touchend', listener);
    document.addEventListener('touchcancel', listener);
};

$lib.PictureQuiz.drawCanvas = function (data) {
    switch (data.eventtype) {
        case "mousedown":
            $lib.PictureQuiz.initDraw(data.pos);
            break;
        case "mousemove":
            data.path.forEach($lib.PictureQuiz.draw);
            break;
        case "mouseup":
            $lib.PictureQuiz.finishDraw();
            break;
        case "clearall":
            $lib.PictureQuiz.clearAll();
            break;
        case "undo":
            $lib.PictureQuiz.undo();
            break;
        case "setColor":
            $lib.PictureQuiz.setColor(data.color);
            break;
        case "setWidth":
            $lib.PictureQuiz.setWidth(data.width);
            break;
    }
};

$lib.PictureQuiz.turnStart = function (data) {
    var payload = data;
    var turnOwnerId = data && data.ID !== undefined ? data.ID : null;
    var isDrawer = turnOwnerId !== null && turnOwnerId == $data.id;
    var canPlay = $data.room && $data.room.game && $data.room.game.seq && $data.room.game.seq.some(function (v) {
        var id = (v && typeof v === 'object') ? v.id : v;
        return id == $data.id;
    });

    if (data && data.ID !== undefined) {
        payload = (data.ID == $data.id) ? data.ME : data.OTHER;
    }

    $(".game-user-current").removeClass("game-user-current");
    $(".game-user-bomb").removeClass("game-user-bomb");
    $data._char = payload ? payload.char : "";

    if (canPlay) {
        $stage.game.here.hide();
        $stage.talk.focus();
        $data._relay = true;
    } else {
        $stage.game.here.hide();
        $data._relay = false;
    }

    $("#PQBar").append("<br>" + $data._char);
    clearInterval($data._tTime);
    $data._tTime = addInterval(turnGoing, TICK);
    playBGM('jaqwi');
};

$lib.PictureQuiz.turnGoing = function () {
    var $rtb = $stage.game.roundBar;
    var bRate;
    var tt;

    if (!$data.room) clearInterval($data._tTime);
    $data._roundTime -= TICK;

    tt = $data._spectate ? L['stat_spectate'] : ($data._roundTime * 0.001).toFixed(1) + L['SECOND'];
    $rtb
        .width($data._roundTime / $data.room.time * 0.1 + "%")
        .html(tt);

    if (!$rtb.hasClass("round-extreme"))
        if ($data._roundTime <= $data._fastTime) {
            var bgm = $data.bgm;

            if (bgm && bgm.audio && isFinite(bgm.audio.duration) && bgm.audio.duration > 0) {
                bRate = bgm.audio.currentTime / bgm.audio.duration;
            }
            if (!bgm) {
            } else if (bgm.audio && bgm.audio.paused) stopBGM();
            else playBGM('jaqwiF');
            if (isFinite(bRate) && $data.bgm && $data.bgm.audio) {
                $data.bgm.audio.currentTime = $data.bgm.audio.duration * bRate;
            }
            $rtb.addClass("round-extreme");
        }
};

$lib.PictureQuiz.turnHint = function (data) {
    playSound('mission');
    pushHint(data.hint);
};

$lib.PictureQuiz.turnEnd = function (id, data) {
    var $sc = $("<div>").addClass("deltaScore").html("+" + data.score);
    var $uc = $("#game-user-" + id);

    if (data.giveup) {
        $uc.removeClass("game-user-current").addClass("game-user-bomb");
    } else if (data.answer) {
        $stage.game.here.hide();
        $stage.game.display.html($("<label>").css('color', "#FFFF44").html(data.answer));
        clearInterval($data._tTime);
        stopBGM();
        playSound('horr');
    } else {
        // if(data.mean) turnHint(data);
        if (id == $data.id) $stage.game.here.hide();
        addScore(id, data.score);
        if ($data._roundTime > 10000) $data._roundTime = 10000;
        drawObtainedScore($uc, $sc);
        updateScore(id, getScore(id)).addClass("game-user-current");
        playSound('success');
    }
};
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

$lib.Scramble.roundReady = function (data) {
	var tv = L['jqTheme'] + ": " + L['theme_' + data.theme];

	clearBoard();
	$data._roundTime = $data.room.time * 1000;
	$data._fastTime = 10000;
	$stage.game.display.html(tv);
	$stage.game.items.hide();
	$stage.game.hints.show();
	$(".jjo-turn-time .graph-bar")
		.width("100%")
		.html(tv)
		.css('text-align', "center");
	drawRound(data.round);
	playSound('round_start');
	clearInterval($data._tTime);
};
$lib.Scramble.turnStart = function (data) {
	$(".game-user-current").removeClass("game-user-current");
	$(".game-user-bomb").removeClass("game-user-bomb");
	if ($data.room.game.seq.indexOf($data.id) >= 0) $stage.game.here.show();
	$stage.game.display.html($data._char = data.char);
	clearInterval($data._tTime);
	$data._tTime = addInterval(turnGoing, TICK);
	playBGM('jaqwi');
};
$lib.Scramble.turnGoing = function () {
	var $rtb = $stage.game.roundBar;
	var bRate;
	var tt;

	if (!$data.room) clearInterval($data._tTime);
	$data._roundTime -= TICK;

	tt = $data._spectate ? L['stat_spectate'] : ($data._roundTime * 0.001).toFixed(1) + L['SECOND'];
	$rtb
		.width($data._roundTime / $data.room.time * 0.1 + "%")
		.html(tt);

	if (!$rtb.hasClass("round-extreme")) if ($data._roundTime <= $data._fastTime) {
		bRate = $data.bgm.currentTime / $data.bgm.duration;
		if ($data.bgm.paused) stopBGM();
		else playBGM('jaqwiF');
		$data.bgm.currentTime = $data.bgm.duration * bRate;
		$rtb.addClass("round-extreme");
	}
};
$lib.Scramble.turnHint = function (data) {
	playSound('mission');
	pushHint(data.hint);
};
$lib.Scramble.turnEnd = function (id, data) {
	var $sc = $("<div>").addClass("deltaScore").html("+" + data.score);
	var $uc = $("#game-user-" + id);

	if (data.giveup) {
		$uc.addClass("game-user-bomb");
	} else if (data.answer) {
		$stage.game.here.hide();
		$stage.game.display.html($("<label>").css('color', "#FFFF44").html(data.answer));
		stopBGM();
		playSound('horr');
	} else {
		// if(data.mean) turnHint(data);
		if (id == $data.id) $stage.game.here.hide();
		addScore(id, data.score);
		if ($data._roundTime > 10000) $data._roundTime = 10000;
		drawObtainedScore($uc, $sc);
		updateScore(id, getScore(id)).addClass("game-user-current");
		playSound('success');
	}
};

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

var RIEUL_TO_NIEUN = [4449, 4450, 4457, 4460, 4462, 4467];
var RIEUL_TO_IEUNG = [4451, 4455, 4456, 4461, 4466, 4469];
var NIEUN_TO_IEUNG = [4455, 4461, 4466, 4469];

function getDueumChar(char) {
    if (!$data.room || $data.room.opts.dueum) return char;

    var code = char.charCodeAt(0);
    if (code < 44032) return char;

    var k = code - 0xAC00;
    if (k < 0 || k > 11171) return char;

    var ca = [Math.floor(k / 28 / 21), Math.floor(k / 28) % 21, k % 28];
    var cb = [ca[0] + 0x1100, ca[1] + 0x1161, ca[2] + 0x11A7];
    var cc = false;

    if (cb[0] == 4357) {
        cc = true;
        if (RIEUL_TO_NIEUN.includes(cb[1])) cb[0] = 4354;
        else if (RIEUL_TO_IEUNG.includes(cb[1])) cb[0] = 4363;
        else cc = false;
    } else if (cb[0] == 4354) {
        if (NIEUN_TO_IEUNG.indexOf(cb[1]) != -1) {
            cb[0] = 4363;
            cc = true;
        }
    }

    if (cc) {
        cb[0] -= 0x1100; cb[1] -= 0x1161; cb[2] -= 0x11A7;
        return String.fromCharCode(((cb[0] * 21) + cb[1]) * 28 + cb[2] + 0xAC00);
    }

    return char;
}

function formatPoolDisplay(pool) {
    return pool.map(function (char) {
        var dueumChar = getDueumChar(char);
        if (dueumChar === char) {
            return char;
        } else {
            return char + '(' + dueumChar + ')';
        }
    }).join(' ');
}

function updatePoolBar() {
    var $bar = $(".jjo-turn-time .graph-bar");
    var poolLength = $data._pool ? $data._pool.length : 0;
    var width = Math.min(poolLength / 8 * 100, 100);
    var bgColor = poolLength > 8 ? "#FF4444" : "#E6E846";

    $bar.width(width + "%")
        .html(poolLength + "/8")
        .css({ 'text-align': "right", 'background-color': bgColor });
}

$lib.Wordstack.roundReady = function (data) {
    var i, len = $data.room.game.title.length;
    var $l;

    clearBoard();
    $data._round = data.round;
    $data._roundTime = $data.room.time * 1000;
    $data._fastTime = 10000;
    $data.chain = 0;

    if (!$data._spectate) {
        $data._pool = data.pool || [];
        $stage.game.display.html(formatPoolDisplay($data._pool));
        updatePoolBar();
    } else {
        $stage.game.display.html(L['spectateWordstack']);
    }

    $stage.game.chain.show().html($data.chain);
    if ($data.room.opts.mission) {
        $stage.game.items.show().css('opacity', 1).html($data.mission = data.mission);
    }
    drawRound(data.round);
    if (!$data._spectate) playSound('round_start');
    clearInterval($data._tTime);
    recordEvent('roundReady', { data: data });
};

$lib.Wordstack.turnStart = function (data) {
    if (!$data._spectate) {
        $stage.game.here.show();
        if (mobile) $stage.game.hereText.val("").focus();
        else $stage.talk.val("").focus();

        if (data.pool && Array.isArray(data.pool)) {
            $data._pool = data.pool;
        }
        var poolDisplay = formatPoolDisplay($data._pool);
        $stage.game.display.html($data._char = poolDisplay || "🔤");
        updatePoolBar();
        playBGM('jaqwi');
    } else {
        $stage.game.display.html(L['spectateWordstack']);
    }

    ws.onmessage = _onMessage;
    clearInterval($data._tTime);
    clearTrespasses();
    $data._tTime = addInterval($lib.Wordstack.turnGoing, TICK);
    $data._roundTime = data.roundTime;
    recordEvent('turnStart', {
        data: data
    });
};

$lib.Wordstack.turnGoing = function () {
    var $rtb = $stage.game.roundBar;
    var bRate;
    var tt;

    if (!$data.room) clearInterval($data._tTime);
    $data._roundTime -= TICK;

    tt = $data._spectate ? L['stat_spectate'] : ($data._roundTime * 0.001).toFixed(1) + L['SECOND'];
    $rtb
        .width($data._roundTime / $data.room.time * 0.1 + "%")
        .html(tt);

    if (!$data._spectate && $data.bgm && !$rtb.hasClass("round-extreme")) {
        if ($data._roundTime <= $data._fastTime) {
            bRate = $data.bgm.currentTime / $data.bgm.duration;
            if ($data.bgm.paused) stopBGM();
            else playBGM('jaqwiF');
            $data.bgm.currentTime = $data.bgm.duration * bRate;
            $rtb.addClass("round-extreme");
        }
    }
};

$lib.Wordstack.turnEnd = function (id, data) {
    var $sc = $("<div>")
        .addClass("deltaScore")
        .html((data.score > 0) ? ("+" + (data.score - data.bonus)) : data.score);
    var $uc = $("#game-user-" + id);

    if (data.ok) {
        if ($data._spectate) {
            $stage.game.display.html(L['spectateWordstack']);
            pushHistory(data.value, data.mean, data.theme, data.wc);
        } else if ($data.id == id) {
            checkFailCombo();
            clearTimeout($data._fail);
            $data.chain++;
            $stage.game.chain.html($data.chain);
            playSound('mission');
            pushHistory(data.value, data.mean, data.theme, data.wc);

            if ($data.room.opts.mission && data.mission) {
                $stage.game.items.html($data.mission = data.mission);
            }

            if (data.pools && data.pools[$data.id]) {
                $data._pool = data.pools[$data.id];
                var poolDisplay = formatPoolDisplay($data._pool);
                $stage.game.display.html(poolDisplay);
                $data._char = poolDisplay;
                updatePoolBar();
            }
        } else {
            pushHistory(data.value, data.mean, data.theme, data.wc);

            if (data.pools && data.pools[$data.id]) {
                $data._pool = data.pools[$data.id];
                var poolDisplay = formatPoolDisplay($data._pool);
                $stage.game.display.html(poolDisplay);
                $data._char = poolDisplay;
                updatePoolBar();
            }
        }

        addScore(id, data.score);
    } else {
        clearInterval($data._tTime);
        $stage.game.here.hide();
        if (!$data._spectate) {
            stopBGM();
            playSound('horr');
        }
        addTimeout(restGoing, 1000, 10);
    }

    if (data.bonus) {
        mobile ? $sc.html("+" + (data.score - data.bonus) + "+" + data.bonus) : addTimeout(function () {
            var $bc = $("<div>")
                .addClass("deltaScore bonus")
                .html("+" + data.bonus);

            drawObtainedScore($uc, $bc);
        }, 500);
    }
    drawObtainedScore($uc, $sc);
    updateScore(id, getScore(id));
};

function restGoing(rest) {
    $(".jjo-turn-time .graph-bar")
        .html(rest + L['afterRun']);
    if (rest > 0) addTimeout(restGoing, 1000, rest - 1);
}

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

var CHAINBATTLE_RIEUL_TO_NIEUN = [4449, 4450, 4452, 4453, 4454, 4457, 4458, 4459, 4460, 4462, 4463, 4464, 4465, 4467, 4468];
var CHAINBATTLE_RIEUL_TO_IEUNG = [4451, 4455, 4456, 4461, 4466, 4469];
var CHAINBATTLE_NIEUN_TO_IEUNG = [4455, 4461, 4466, 4469];

function getChainbattleDueumChar(char) {
	var code, k, ca, cb, changed;

	if (!$data.room || $data.room.opts.dueum) return char;
	code = char.charCodeAt(0);
	if (code < 44032) return char;

	k = code - 0xAC00;
	if (k < 0 || k > 11171) return char;
	ca = [Math.floor(k / 28 / 21), Math.floor(k / 28) % 21, k % 28];
	cb = [ca[0] + 0x1100, ca[1] + 0x1161, ca[2] + 0x11A7];
	changed = false;

	if (cb[0] == 4357) {
		if (CHAINBATTLE_RIEUL_TO_NIEUN.includes(cb[1])) {
			cb[0] = 4354;
			changed = true;
		} else if (CHAINBATTLE_RIEUL_TO_IEUNG.includes(cb[1])) {
			cb[0] = 4363;
			changed = true;
		}
	} else if (cb[0] == 4354 && CHAINBATTLE_NIEUN_TO_IEUNG.includes(cb[1])) {
		cb[0] = 4363;
		changed = true;
	}

	if (!changed) return char;
	cb[0] -= 0x1100;
	cb[1] -= 0x1161;
	cb[2] -= 0x11A7;
	return String.fromCharCode(((cb[0] * 21) + cb[1]) * 28 + cb[2] + 0xAC00);
}

function formatChainbattleChar(char) {
	var dueumChar = getChainbattleDueumChar(char);

	return dueumChar == char ? char : char + '(' + dueumChar + ')';
}

$lib.Chainbattle.roundReady = function (data) {
	clearBoard();
	$data._round = data.round;
	$data._roundTime = $data.room.time * 1000;
	$data.chain = 0;

	if (!$data._spectate) {
		$data._char = data.char;
		$stage.game.display.html(formatChainbattleChar($data._char));
	} else {
		$stage.game.display.html(L['spectateChainbattle']);
	}
	$stage.game.chain.show().html($data.chain);
	if ($data.room.opts.mission) {
		$stage.game.items.show().css('opacity', 1).html($data.mission = data.mission);
	}
	drawRound(data.round);
	if (!$data._spectate) playSound('round_start');
	clearInterval($data._tTime);
	recordEvent('roundReady', { data: data });
};

$lib.Chainbattle.turnStart = function (data) {
	if (!$data._spectate) {
		$stage.game.here.show();
		if (mobile) $stage.game.hereText.val('').focus();
		else $stage.talk.val('').focus();
		$stage.game.display.html(formatChainbattleChar($data._char));
		playBGM('jaqwi');
	} else {
		$stage.game.display.html(L['spectateChainbattle']);
	}

	ws.onmessage = _onMessage;
	clearInterval($data._tTime);
	clearTrespasses();
	$('.jjo-turn-time .graph-bar').width('100%').css('background-color', '#E6E846');
	$data._roundTime = data.roundTime;
	$data._fastTime = 10000;
	$data._tTime = addInterval($lib.Chainbattle.turnGoing, TICK);
	recordEvent('turnStart', { data: data });
};

$lib.Chainbattle.turnGoing = function () {
	var $roundBar = $stage.game.roundBar;
	var bgmRate;

	if (!$data.room) clearInterval($data._tTime);
	$data._roundTime -= TICK;
	$roundBar
		.width($data._roundTime / $data.room.time * 0.1 + '%')
		.html($data._spectate ? L['stat_spectate'] : ($data._roundTime * 0.001).toFixed(1) + L['SECOND']);

	if (!$data._spectate && $data.bgm && !$roundBar.hasClass('round-extreme') && $data._roundTime <= $data._fastTime) {
		bgmRate = $data.bgm.currentTime / $data.bgm.duration;
		if ($data.bgm.paused) stopBGM();
		else playBGM('jaqwiF');
		$data.bgm.currentTime = $data.bgm.duration * bgmRate;
		$roundBar.addClass('round-extreme');
	}
};

$lib.Chainbattle.turnEnd = function (id, data) {
	var $user = $('#game-user-' + id);
	var $score = $('<div>').addClass('deltaScore').html(data.score > 0 ? '+' + (data.score - data.bonus) : data.score);

	if (data.ok) {
		if (id == $data.id) {
			pushHistory(data.value, data.mean, data.theme, data.wc);
		}
		addScore(id, data.score);
		if (!$data._spectate && id == $data.id) {
			clearTimeout($data._fail);
			$data.chain++;
			$data._char = data.chars[$data.id];
			$stage.game.chain.html($data.chain);
			$stage.game.display.html(formatChainbattleChar($data._char));
			playSound('mission');
			if (data.mission) {
				$stage.game.items.html($data.mission = data.mission);
			}
		}
	} else {
		clearInterval($data._tTime);
		$stage.game.here.hide();
		if (!$data._spectate) {
			stopBGM();
			playSound('horr');
		}
	}

	if (data.bonus) {
		mobile ? $score.html('+' + (data.score - data.bonus) + '+' + data.bonus) : addTimeout(function () {
			drawObtainedScore($user, $('<div>').addClass('deltaScore bonus').html('+' + data.bonus));
		}, 500);
	}
	if (data.ok) {
		drawObtainedScore($user, $score);
		updateScore(id, getScore(id));
	}
};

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

var VENEZIA_WIDTH = 298;
var VENEZIA_HEIGHT = 280;
var VENEZIA_MAX_LIVES = 10;

function stopVenezia() {
	if ($data.venezia && $data.venezia.frame) {
		cancelAnimationFrame($data.venezia.frame);
		$data.venezia.frame = null;
	}
}

function updateVeneziaLives() {
	var game = $data.venezia;
	var percent;

	if (!game) return;

	percent = game.lives / VENEZIA_MAX_LIVES * 100;
	$(".jjo-turn-time .graph-bar")
		.width(percent + "%")
		.html(game.lives + " / " + VENEZIA_MAX_LIVES)
		.css({ 'text-align': "right", 'background-color': "#E64A4A" });
}

function drawVenezia() {
	var game = $data.venezia;
	var elapsed;
	var elapsedSinceLastDraw;
	var speed;
	var spawnInterval;
	var word;
	var i;
	var visibleWords = [];

	if (!game || !game.active) return;

	elapsed = Date.now() - game.startedAt;
	elapsedSinceLastDraw = Date.now() - game.lastDrawAt;
	game.lastDrawAt = Date.now();
	speed = 45 + Math.min(elapsed / game.roundTime, 1) * 110;
	spawnInterval = 1600 - Math.min(elapsed / game.roundTime, 1) * 950;
	while (game.nextIndex < game.list.length && elapsed >= game.nextIndex * spawnInterval) {
		game.words.push({
			index: game.nextIndex,
			text: game.list[game.nextIndex],
			x: 24 + Math.random() * (VENEZIA_WIDTH - 160),
			y: -24
		});
		game.nextIndex++;
	}

	game.ctx.fillStyle = "#FFFFFF";
	game.ctx.fillRect(0, 0, VENEZIA_WIDTH, VENEZIA_HEIGHT);
	game.ctx.font = "17px NBGothic";
	game.ctx.textBaseline = "top";
	for (i = 0; i < game.words.length; i++) {
		word = game.words[i];
		word.y += speed * (elapsedSinceLastDraw / 1000);
		if (word.y >= VENEZIA_HEIGHT && !word.missed) {
			word.missed = true;
			if (game.lives > 0) {
				game.lives--;
				updateVeneziaLives();
			}
			if (game.lives == 0) {
				game.active = false;
				$data._relay = false;
				$stage.game.display.text("목숨을 모두 잃었습니다.");
				return;
			}
		}
		visibleWords.push(word);
		game.ctx.fillStyle = "#222222";
		game.ctx.fillText(word.text, word.x, word.y);
	}
	game.words = visibleWords;

	if (game.active) game.frame = requestAnimationFrame(drawVenezia);
}

$lib.Venezia.roundReady = function (data) {
	stopVenezia();
	clearBoard();
	$stage.box.game.addClass("venezia-mode");
	$stage.game.round.insertAfter($stage.box.game.find(".jjoEyeL"));
	$data._round = data.round;
	$data._roundTime = $data.room.time * 1000;
	$data._fastTime = 10000;
	$data.venezia = {
		active: false,
		canvas: $("<canvas>")
			.attr({ width: VENEZIA_WIDTH, height: VENEZIA_HEIGHT })
			.css({ display: "block", margin: "0 auto", background: "#FFFFFF" })[0],
		list: data.list || [],
		words: [],
		nextIndex: 0,
		lives: VENEZIA_MAX_LIVES,
		roundTime: $data._roundTime
	};
	$stage.game.display.empty().append($data.venezia.canvas);
	$data.venezia.ctx = $data.venezia.canvas.getContext("2d");
	updateVeneziaLives();
	drawRound(data.round);
	playSound('round_start');
	recordEvent('roundReady', { data: data });
};

$lib.Venezia.turnStart = function (data) {
	var game = $data.venezia;

	if (!$data._spectate) {
		$stage.talk.val("").focus();
	}
	game.roundTime = data.roundTime;
	game.startedAt = Date.now();
	game.lastDrawAt = game.startedAt;
	game.active = true;
	$data._relay = true;
	ws.onmessage = _onMessage;
	clearTrespasses();
	clearInterval($data._tTime);
	$data._tTime = addInterval($lib.Venezia.turnGoing, TICK);
	$data._roundTime = data.roundTime;
	playBGM('jaqwi');
	drawVenezia();
	recordEvent('turnStart', { data: data });
};

$lib.Venezia.turnGoing = $lib.Jaqwi.turnGoing;

$lib.Venezia.turnEnd = function (id, data) {
	var game = $data.venezia;

	if (data.error) {
		playSound('fail');
		return;
	}
	if (data.ok) {
		if ($data.id == id && game) {
			game.words = game.words.filter(function (word) {
				return word.index !== data.index;
			});
			playSound('mission');
		}
		addScore(id, data.score);
		updateScore(id, getScore(id));
		return;
	}

	if (game) game.active = false;
	$data._relay = false;
	stopVenezia();
	clearInterval($data._tTime);
	stopBGM();
	playSound('horr');
};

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

var spamWarning = 0;
var spamCount = 0;
// var smile = 94, tag = 35;

function resetAlertButtons() {
	$stage.dialog.alertOK.text(L['OK']);
	$stage.dialog.alertCancel.text(L['NO']);
}
function showHandChoice(callback) {
	var restore = function () {
		$stage.dialog.alert.off('hide.hand');
		resetAlertButtons();
	};

	$stage.dialog.alertText.html(L['dressWhichHand']);
	$stage.dialog.alertOK.text(L['leftHand']).off('click').on('click', function (e) {
		$stage.dialog.alert.hide();
		restore();
		callback(true);
	});
	$stage.dialog.alertCancel.text(L['rightHand']).show().off('click').on('click', function (e) {
		$stage.dialog.alert.hide();
		restore();
		callback(false);
	});
	$stage.dialog.alert.off('hide').on('hide.hand', restore);
	showDialog($stage.dialog.alert);
}
function showPrompt(message, callback, opts) {
	var done = false;
	var $input = $("<input>").addClass("alert-prompt-input").attr({
		type: (opts && opts.password) ? "password" : "text",
		maxlength: (opts && opts.maxLength) || 100,
		autocomplete: "off"
	}).val((opts && opts.value) || "");
	var finish = function (value) {
		if (done) return;
		done = true;
		$stage.dialog.alert.off('hide.prompt').hide();
		callback(value);
	};

	resetAlertButtons();
	$stage.dialog.alertText.empty().append($("<div>").html(message), $input);
	$input.on('keydown', function (e) {
		if (e.keyCode == 13) { e.preventDefault(); finish($input.val()); }
		else if (e.keyCode == 27) { e.preventDefault(); finish(null); }
	});
	$stage.dialog.alertOK.off('click').on('click', function (e) {
		finish($input.val());
	});
	$stage.dialog.alertCancel.show().off('click').on('click', function (e) {
		finish(null);
	});
	$stage.dialog.alert.off('hide').on('hide.prompt', function () {
		if (!done) { done = true; callback(null); }
	});
	showDialog($stage.dialog.alert);
	setTimeout(function () { $input.trigger('focus'); }, 0);
}
function showAlert(message) {
	resetAlertButtons();
	$stage.dialog.alertText.html(message);
	$stage.dialog.alertCancel.hide().off('click');
	$stage.dialog.alertOK.off('click').on('click', function (e) {
		$stage.dialog.alert.hide();
	});
	showDialog($stage.dialog.alert);
}

function showConfirm(message, onConfirm, onCancel) {
	var isConfirmed = false;
	var isCancelled = false;

	resetAlertButtons();
	$stage.dialog.alertText.html(message);

	$stage.dialog.alertOK.off('click').on('click', function (e) {
		isConfirmed = true;
		$stage.dialog.alert.hide();
		if (onConfirm) onConfirm(true);
	});

	$stage.dialog.alertCancel.show().off('click').on('click', function (e) {
		isCancelled = true;
		$stage.dialog.alert.hide();
		if (onCancel) onCancel(false);
	});

	$stage.dialog.alert.off('hide').on('hide', function () {
		if (!isConfirmed && !isCancelled && onCancel) {
			onCancel(false);
		}
	});

	showDialog($stage.dialog.alert);
}

function handleLinkWarning(url) {
	showConfirm(L['linkWarning'], function () {
		window.open(url);
	});
}

function zeroPadding(num, len) { var s = num.toString(); return "000000000000000".slice(0, Math.max(0, len - s.length)) + s; }
function send(type, data, toMaster) {
	var i, r = { type: type };
	var subj = toMaster ? ws : (rws || ws);
	var isPictureQuizEvent = type === "pictureQuiz";

	for (i in data) r[i] = data[i];

	/*if($data._talkValue == r.value){
		if(++$data._sameTalk >= 3) return fail();
	}else $data._sameTalk = 0;
	$data._talkValue = r.value;*/

	if (type != "test" && !isPictureQuizEvent) if (spamCount++ > 10) {
		if (++spamWarning >= 3) return subj.close();
		spamCount = 5;
	}

	if (subj && subj.readyState === 1) {
		subj.send(JSON.stringify(r));
	} else if (subj && subj.readyState === 0) {
		if (!$data._sendQueue) $data._sendQueue = [];
		$data._sendQueue.push({ type: type, data: data, toMaster: toMaster });
	}
}
function loading(text) {
	if (text) {
		if ($("#Intro").is(':visible')) {
			$stage.loading.hide();
			$("#intro-text").html(text);
		} else $stage.loading.show().html(text);
	} else $stage.loading.hide();
}
function showDialog($d, noToggle) {
	var size = [$(window).width(), $(window).height()];

	if (!noToggle && $d.is(":visible")) {
		$d.hide();
		return false;
	} else {
		$(".dialog-front").removeClass("dialog-front");
		$d.show().addClass("dialog-front").css({
			'left': (size[0] - $d.width()) * 0.5,
			'top': (size[1] - $d.height()) * 0.5
		});
		return true;
	}
}
function applyOptions(opt) {
	$data.opts = opt;
	if ($data.opts.su) $data.opts.usn = false;

	$data.muteBGM = $data.opts.mb;
	$data.muteEff = $data.opts.me;
	$data.muteIngame = $data.opts.mi;
	$data.BGMVolume = parseFloat($data.opts.bv);
	$data.EffectVolume = parseFloat($data.opts.ev);
	$data.IngameVolume = parseFloat($data.opts.iv);

	if ($data.BGMVolume <= 0.01) $data.BGMVolume = 0;
	if ($data.EffectVolume <= 0.01) $data.EffectVolume = 0;
	if ($data.IngameVolume <= 0.01) $data.IngameVolume = 0;
	if ($data.opts.bs) {
		$("#bgm-select").val($data.opts.bs);
	}
	$data.opts.ff = ["gyeonggi-title", "trickcal"].indexOf($data.opts.ff) === -1 ? "original" : $data.opts.ff;
	$("body").attr("data-font", $data.opts.ff);
	$("#font-select").val($data.opts.ff);

	$("#mute-bgm").attr('checked', $data.muteBGM);
	$("#mute-effect").attr('checked', $data.muteEff);
	$("#mute-ingame").attr('checked', $data.muteIngame);
	$("#bgm-volume").val($data.BGMVolume);
	$("#effect-volume").val($data.EffectVolume);
	$("#ingame-volume").val($data.IngameVolume);
	$("#bgm-volume").prop('disabled', $data.muteBGM).css('opacity', $data.muteBGM ? '0.5' : '1');
	$("#effect-volume").prop('disabled', $data.muteEff).css('opacity', $data.muteEff ? '0.5' : '1');
	$("#ingame-volume").prop('disabled', $data.muteIngame).css('opacity', $data.muteIngame ? '0.5' : '1');

	$("#deny-vibrate").attr('checked', $data.opts.dv);
	$("#deny-invite").attr('checked', $data.opts.di);
	$("#deny-whisper").attr('checked', $data.opts.dw);
	$("#deny-friend").attr('checked', $data.opts.df);
	$("#auto-ready").attr('checked', $data.opts.ar);
	$("#sort-user").attr('checked', $data.opts.su);
	$("#user-sort-level").prop('checked', $data.opts.su);
	$("#user-sort-nickname").prop('checked', $data.opts.usn);
	$("#only-waiting").attr('checked', $data.opts.ow);
	$("#only-unlock").attr('checked', $data.opts.ou);
	$("#no-filter").attr('checked', $data.opts.nf);
	$("#deny-tip").prop('checked', !!$data.opts.dt);
	$("#chat-auto-scroll").prop('checked', !$data.opts.na);

	var selectedBGM = $("#bgm-select").val();
	if ($data.bgm && $data.bgm.key === "lobby") {
		if ($data.bgm.originalKey !== selectedBGM) {
			$data.bgm = playBGM('lobby', true);
			return;
		}
	}
	if ($data.bgm) {
		var targetVol = ($data.muteBGM || $data.BGMVolume === 0) ? 0 : $data.BGMVolume;
		if ($data.bgm.gainNode) {
			try {
				$data.bgm.gainNode.gain.cancelScheduledValues(audioContext.currentTime);
				if (targetVol === 0) {
					$data.bgm.gainNode.gain.setValueAtTime(0, audioContext.currentTime);
				} else {
					$data.bgm.gainNode.gain.setTargetAtTime(targetVol, audioContext.currentTime, 0.1);
				}
			} catch (e) {
				$data.bgm.gainNode.gain.value = targetVol;
			}
		} else if ($data.bgm.audio) {
			$data.bgm.audio.volume = targetVol;
		}
	}
	if (typeof $_sound !== 'undefined') {
		var effTargetVol = ($data.muteEff || $data.EffectVolume === 0) ? 0 : $data.EffectVolume;
		var ingameTargetVol = ($data.muteIngame || $data.IngameVolume === 0) ? 0 : $data.IngameVolume;
		for (var k in $_sound) {
			var s = $_sound[k];
			if (s) {
				var cat = getSoundCategory(k);
				var targetVol = (cat === 'ingame' ? ingameTargetVol : (cat === 'effect' ? effTargetVol : 0));
				if (s.loop === false || cat === 'ingame') {
					if (s.gainNode) {
						try {
							s.gainNode.gain.cancelScheduledValues(audioContext.currentTime);
							if (targetVol === 0) {
								s.gainNode.gain.setValueAtTime(0, audioContext.currentTime);
							} else {
								s.gainNode.gain.setTargetAtTime(targetVol, audioContext.currentTime, 0.1);
							}
						} catch (e) {
							s.gainNode.gain.value = targetVol;
						}
					} else if (s.audio) {
						s.audio.volume = targetVol;
					}
				}
			}
		}
	}
}
function checkInput() {
	/*var v = $stage.talk.val();
	var len = v.length;
	
	if($data.room) if($data.room.gaming){
		if(len - $data._kd.length > 3) $stage.talk.val($data._kd);
		if($stage.talk.is(':focus')){
			$data._kd = v;
		}else{
			$stage.talk.val($data._kd);
		}
	}
	$data._kd = v;*/
}
function addInterval(cb, v, a1, a2, a3, a4, a5) {
	var R = _setInterval(cb, v, a1, a2, a3, a4, a5);

	$data._timers.push(R);
	return R;
}
function addTimeout(cb, v, a1, a2, a3, a4, a5) {
	var R = _setTimeout(cb, v, a1, a2, a3, a4, a5);

	$data._timers.push(R);
	return R;
}
function clearTrespasses() {
	return; // 일단 비활성화
	var jt = [];
	var xStart = $data._xintv || 0;
	var xEnd = _setTimeout(checkInput, 1);
	var rem = 0;
	var i;

	for (i in $.timers) {
		jt.push($.timers[i].id);
	}
	function censor(id) {
		if (jt.indexOf(id) == -1 && $data._timers.indexOf(id) == -1) {
			rem++;
			clearInterval(id);
		}
	}
	for (i = 0; i < 53; i++) {
		censor(i);
	}
	for (i = xStart; i < xEnd; i++) {
		censor(i);
	}
	$data._xintv = xEnd;
}
function route(func, a0, a1, a2, a3, a4) {
	if (!$data.room) return;
	var r = RULE[MODE[$data.room.mode]];

	if (!r) return null;
	$lib[r.rule][func].call(this, a0, a1, a2, a3, a4);
}
function connectToRoom(chan, rid) {
	var url = $data.URL.replace(/:(\d+)/, function (v, p1) {
		return ":" + (Number(p1) + 416 + Number(chan) - 1);
	}) + "&" + chan + "&" + rid;

	if (rws) return;
	rws = new _WebSocket(url);

	loading(L['connectToRoom'] + "\n<center><button id='ctr-close'>" + L['ctrCancel'] + "</button></center>");
	$("#ctr-close").on('click', function () {
		loading();
		if (rws) rws.close();
	});
	rws.onopen = function (e) {
		console.log("room-conn", chan, rid);

		if ($data._sendQueue && $data._sendQueue.length > 0) {
			var queue = $data._sendQueue;
			$data._sendQueue = [];
			for (var i = 0; i < queue.length; i++) {
				if (queue[i].toMaster === false) {
					send(queue[i].type, queue[i].data, false);
				}
			}
		}
	};
	rws.onmessage = _onMessage;
	rws.onclose = function (e) {
		console.log("room-disc", chan, rid);
		rws = undefined;
	};
	rws.onerror = function (e) {
		console.warn(L['error'], e);
	};
}
/* function checkAge() {
	if (!confirm(L['checkAgeAsk'])) return send('caj', { answer: "no" }, true);

	while (true) {
		var input = [], lv = 1;

		while (lv <= 3) {
			var str = prompt(L['checkAgeInput' + lv]);

			if (!str || isNaN(str = Number(str))) {
				if (--lv < 1) break; else continue;
			}
			if (lv == 1 && (str < 1000 || str > 2999)) {
				alert(str + "\n" + L['checkAgeNo']);
				continue;
			}
			if (lv == 2 && (str < 1 || str > 12)) {
				alert(str + "\n" + L['checkAgeNo']);
				continue;
			}
			if (lv == 3 && (str < 1 || str > 31)) {
				alert(str + "\n" + L['checkAgeNo']);
				continue;
			}
			input[lv++ - 1] = str;
		}
		if (lv == 4) {
			if (confirm(L['checkAgeSure'] + "\n"
				+ input[0] + L['YEAR'] + " "
				+ input[1] + L['MONTH'] + " "
				+ input[2] + L['DATE'])) return send('caj', { answer: "yes", input: [input[1], input[2], input[0]] }, true);
		} else {
			if (confirm(L['checkAgeCancel'])) return send('caj', { answer: "no" }, true);
		}
	}
} */
function onMessage(data) {
	var i;
	var $target;

	switch (data.type) {
		case 'notice':
			notice(data.value);
			break;
		case 'recaptcha':
			var $introText = $("#intro-text");
			$introText.empty();
			$introText.html('GUEST는 캡챠 인증이 필요합니다.' +
				'<br/>로그인을 하시면 캡챠 인증을 건너뛰실 수 있습니다.' +
				'<br/><br/>');
			$introText.append($('<div class="g-recaptcha" id="recaptcha" style="display: table; margin: 0 auto;"></div>'));

			grecaptcha.render('recaptcha', {
				'sitekey': data.siteKey,
				'callback': recaptchaCallback
			});
			break;
		case 'welcome':
			$data.id = data.id;
			$data.guest = data.guest;
			$data.admin = data.admin;
			$data.users = data.users;
			$data.robots = {};
			$data.rooms = data.rooms;
			$data.place = 0;
			$data.friends = data.friends;
			$data._friends = {};
			$data._playTime = data.playTime;
			$data._okg = data.okg;
			$data._gaming = false;
			$data.nickname = data.nickname;
			$data.exordial = data.exordial;
			$data.box = data.box;
			if (data.test) showAlert(L['welcomeTestServer']);
			if (location.hash[1]) tryJoin(location.hash.slice(1));
			updateUI(undefined, true);
			welcome();
			if (data.caj) checkAge();
			if (!$data.guest) loadEnhance();
			if (!$data.guest) checkNicknameSetup();
			if (!$data.guest) loadProfileBadges();
			updateCommunity();
			updateFriendRequests();
			showBlacklist();
			break;
		case 'conn':
			$data.setUser(data.user.id, data.user);
			updateUserList();
			break;
		case 'disconn':
			$data.setUser(data.id, null);
			updateUserList();
			break;
		case 'connRoom':
			if ($data._preQuick) {
				playSound('success');
				$stage.dialog.quick.hide();
				delete $data._preQuick;
			}
			$stage.dialog.quick.hide();
			$data.setUser(data.user.id, data.user);
			$target = $data.usersR[data.user.id] = data.user;

			if ($target.id == $data.id) loading();
			else notice(escName($target) + L['hasJoined']);
			updateUserList();
			break;
		case 'disconnRoom':
			$target = $data.usersR[data.id];

			if ($target) {
				delete $data.usersR[data.id];
				notice(escName($target) + L['hasLeft']);
				updateUserList();
			}
			break;
		case 'yell':
			yell(data.value);
			notice(data.value, L['yell']);
			break;
		case 'dying':
			yell(L['dying']);
			notice(L['dying'], L['yell']);
			break;
		case 'tail':
			notice(data.a + "|" + data.rid + "@" + data.id + ": " + ((data.msg instanceof String) ? data.msg : JSON.stringify(data.msg)).replace(/</g, "&lt;").replace(/>/g, "&gt;"), "tail");
			break;
		case 'chat':
			if (data.notice) {
				notice(L['error_' + data.code]);
			} else {
				chat(data.profile || { title: L['robot'] }, data.value, data.from, data.timestamp);
			}
			break;
		case 'pong':
			notice((L['cmd_p_result'] || 'Ping: {V1}ms').replace('{V1}', Date.now() - data.t));
			break;
		case 'roomStuck':
			rws.close();
			break;
		case 'preRoom':
			connectToRoom(data.channel, data.id);
			break;
		case 'room':
			processRoom(data);
			checkRoom(data.modify && data.myRoom);
			updateUI(data.myRoom);
			if (data.modify && $data.room && data.myRoom) {
				if ($data._rTitle != $data.room.title) animModified('.room-head-title');
				if ($data._rMode != getRoomModeKey($data.room)) animModified('.room-head-mode');
				if ($data._rLimit != $data.room.limit) animModified('.room-head-limit');
				if ($data._rRound != $data.room.round) animModified('.room-head-round');
				if ($data._rTime != $data.room.time) animModified('.room-head-time');
			}
			break;
		case 'updateUser':
			if (data.nickname) $data.users[data.id].nickname = $data.users[data.id].profile.title = $data.users[data.id].profile.name = data.nickname;
			if (data.exordial) $data.users[data.id].exordial = data.exordial;
			if (data.hasOwnProperty('fixed')) $data.users[data.id].fixed = data.fixed;
			if (data.id == $data.id) updateFixNick();
			if ($data.room) updateUI($data.room.id == data.place);
			else updateUI(undefined, true);
			break;
		case 'user':
			delete data.type;
			$data.setUser(data.id, data);
			if ($data.room) updateUI($data.room.id == data.place);
			break;
		case 'friends':
			$data._friends = {};
			for (i in data.list) {
				data.list[i].forEach(function (v) {
					$data._friends[v] = { server: i };
				});
			}
			updateCommunity();
			break;
		case 'friend':
			$data._friends[data.id] = { server: (data.stat == "on") ? data.s : false };
			if ($data._friends[data.id] && $data.friends[data.id])
				notice(((data.stat == "on") ? ("&lt;<b>" + L['server_' + $data._friends[data.id].server] + "</b>&gt; ") : "")
					+ L['friend'] + " " + escapeHtml(String($data.friends[data.id])) + L['fstat_' + data.stat]);
			updateCommunity();
			break;
		case 'friendAdd':
			$target = $data.users[data.from].profile;
			i = ($target.title || $target.name) + "(#" + data.from.substr(0, 5) + ")";
			if ($data.opts.df) {
				send('friendAddRes', {
					from: data.from,
					res: false
				}, true);
			} else {
				$data._friendReqs = $data._friendReqs || {};
				$data._friendReqs[data.from] = i;
				notice(escapeHtml(i) + L['friendRequestArrived']);
				updateFriendRequests();
			}
			break;
		case 'friendAddRes':
			$target = $data.users[data.target].profile;
			i = ($target.title || $target.name) + "(#" + data.target.substr(0, 5) + ")";
			notice(escapeHtml(i) + L['friendAddRes_' + (data.res ? 'ok' : 'no')]);
			if (data.res) {
				$data.friends[data.target] = $target.title || $target.name;
				$data._friends[data.target] = { server: $data.server };
				updateCommunity();
			}
			break;
		case 'friendEdit':
			$data.friends = data.friends;
			updateCommunity();
			break;
		case 'starting':
			loading(L['gameLoading']);
			break;
		case 'roundReady':
			route("roundReady", data);
			break;
		case 'turnStart':
			route("turnStart", data);
			break;
		case 'turnError':
			turnError(data.code, data.value);
			break;
		case 'turnHint':
			route("turnHint", data);
			break;
		case 'drawCanvas':
			route("drawCanvas", data);
			break;
		case 'turnEnd':
			data.score = Number(data.score);
			data.bonus = Number(data.bonus);
			if ($data.room) {
				$data._tid = data.target || $data.room.game.seq[$data.room.game.turn];
				if ($data._tid) {
					if ($data._tid.robot) $data._tid = $data._tid.id;
					if (data.giveup) {
						$("#game-user-" + $data._tid).removeClass("game-user-current").addClass("game-user-bomb");
					}
					turnEnd($data._tid, data);
				}
				if (data.baby) {
					playSound('success');
				}
			}
			break;
		case 'roundEnd':
			for (i in data.users) {
				$data.setUser(i, data.users[i]);
			}
			/*if($data.guest){
				$stage.menu.exit.trigger('click');
				alert(L['guestExit']);
			}*/
			$data._resultRank = data.ranks;
			roundEnd(data.result, data.data);
			doReservedExit();
			break;
		case 'kickVote':
			$data._kickTarget = $data.users[data.target];
			if ($data.id != data.target && $data.id != $data.room.master) {
				kickVoting(data.target);
			}
			notice(escName($data._kickTarget) + L['kickVoting']);
			break;
		case 'kickDeny':
			notice(getKickText($data._kickTarget.profile, data));
			break;
		case 'invited':
			if ($data.opts.di) {
				send('inviteRes', {
					from: data.from,
					res: false
				});
			} else {
				showConfirm(data.from + L['invited'], function () {
					send('inviteRes', {
						from: data.from,
						res: true
					});
				}, function () {
					send('inviteRes', {
						from: data.from,
						res: false
					});
				});
			}
			break;
		case 'inviteNo':
			$target = $data.users[data.target];
			notice(escName($target) + L['inviteDenied']);
			break;
		case 'okg':
			if ($data._playTime > data.time) {
				notice(L['okgExpired']);
			} else if ($data._okg != data.count) notice(L['okgNotice'] + " (" + L['okgCurrent'] + data.count + ")");
			$data._playTime = data.time;
			$data._okg = data.count;
			break;
		case 'obtain':
			queueObtain(data);
			// notice(L['obtained'] + ": " + iName(data.key) + " x" + data.q);
			break;
		case 'expired':
			for (i in data.list) {
				notice(iName(data.list[i]) + L['hasExpired']);
			}
			break;
		case 'blocked':
			notice(L['blocked']);
			break;
		case 'test':
			if ($data._test = !$data._test) {
				$data._testt = addInterval(function () {
					if ($stage.talk.val() != $data._ttv) {
						send('test', { ev: "c", v: $stage.talk.val() }, true);
						$data._ttv = $stage.talk.val();
					}
				}, 100);
				document.onkeydown = function (e) {
					send('test', { ev: "d", c: e.keyCode }, true);
				};
				document.onkeyup = function (e) {
					send('test', { ev: "u", c: e.keyCode }, true);
				};
			} else {
				clearInterval($data._testt);
				document.onkeydown = undefined;
				document.onkeyup = undefined;
			}
			break;
		case 'reportDone':
			$stage.dialog.report.hide();
			$stage.dialog.reportOK.prop('disabled', false);
			showAlert(L['reportDone']);
			break;
		case 'error':
			$stage.dialog.reportOK.prop('disabled', false);
			i = data.message || "";
			if (data.code == 401) {
				/* 로그인
				$.cookie('preprev', location.href);
				location.href = "/login?desc=login_kkutu"; */
			} else if (data.code == 403) {
				loading();
				playBGM('lobby');
			} else if (data.code == 406) {
				if ($stage.dialog.quick.is(':visible')) {
					$data._preQuick = false;
					break;
				}
			} else if (data.code == 409) {
				i = L['server_' + i];
			} else if (data.code == 416) {
				// 게임 중
				showConfirm(L['error_' + data.code], function () {
					stopBGM();
					$data._spectate = true;
					$data._gaming = true;
					send('enter', { id: data.target, password: $data._pw, spectate: true }, true);
				});
				return;
			} else if (data.code == 413) {
				$stage.dialog.room.hide();
				$stage.menu.setRoom.trigger('click');
			} else if (data.code == 429) {
				playBGM('lobby');
			} else if (data.code == 430) {
				$data.setRoom(data.message, null);
				if ($stage.dialog.quick.is(':visible')) {
					$data._preQuick = false;
					break;
				}
			} else if (data.code == 431 || data.code == 432 || data.code == 433) {
				$stage.dialog.room.show();
			} else if (data.code == 444) {
				i = data.message;
				if (i.indexOf("생년월일") != -1) {
					showAlert("생년월일이 올바르게 입력되지 않아 게임 이용이 제한되었습니다. 잠시 후 다시 시도해 주세요.");
					break;
				}
				/* Enhanced User Block System [S] */
				if (!data.blockedUntil) break;

				var blockedUntil = new Date(parseInt(data.blockedUntil));
				var block = "\n제한 시점: " + blockedUntil.getFullYear() + "년 " + blockedUntil.getMonth() + 1 + "월 " +
					blockedUntil.getDate() + "일 " + blockedUntil.getHours() + "시 " + blockedUntil.getMinutes() + "분까지";

				showAlert("[#444] " + L['error_444'] + i + block);
				break;
			} else if (data.code == 446) {
				i = data.reasonBlocked;
				if (!data.ipBlockedUntil) break;

				var blockedUntil = new Date(parseInt(data.ipBlockedUntil));
				var block = "\n제한 시점: " + blockedUntil.getFullYear() + "년 " + blockedUntil.getMonth() + 1 + "월 " +
					blockedUntil.getDate() + "일 " + blockedUntil.getHours() + "시 " + blockedUntil.getMinutes() + "분까지";

				showAlert("[#446] " + L['error_446'] + i + block);
				break;
				/* Enhanced User Block System [E] */
			} else if (data.code === 447) {
				showAlert("자동화 봇 방지를 위한 캡챠 인증에 실패했습니다. 메인 화면에서 다시 시도해 주세요.");
				break;
			}
			showAlert("[#" + data.code + "] " + L['error_' + data.code] + i);
			break;
		default:
			break;
	}
	if ($data._record) recordEvent(data);

	function recaptchaCallback(response) {
		ws.send(JSON.stringify({ type: 'recaptcha', token: response }));
	}
}
function welcome() {
	playBGM('lobby');
	$("#Intro").animate({ 'opacity': 1 }, 1000).animate({ 'opacity': 0 }, 1000);
	$("#intro-text").text(L['welcome']);
	addTimeout(function () {
		$("#Intro").hide();
	}, 2000);

	if ($data.admin) console.log("관리자 모드");
	showTip();
}
function showTip() {
	var tips = Array.isArray(L['tips']) ? L['tips'] : [];

	if (tips.length && !($data.opts && $data.opts.dt)) notice(tips[Math.floor(Math.random() * tips.length)], L['tipHead']);
}
function getKickText(profile, vote) {
	var vv = L['agree'] + " " + vote.Y + ", " + L['disagree'] + " " + vote.N + L['kickCon'];
	if (vote.Y >= vote.N) {
		vv += escapeHtml(String(profile.title || profile.name)) + L['kicked'];
	} else {
		vv += escapeHtml(String(profile.title || profile.name)) + L['kickDenied'];
	}
	return vv;
}
function runCommand(cmd) {
	var i, c, CMD = {
		'/ㄱ': L['cmd_r'],
		'/청소': L['cmd_cls'],
		'/ㄹ': L['cmd_f'],
		'/ㄷ': L['cmd_e'],
		'/ㄷㄷ': L['cmd_ee'],
		'/무시': L['cmd_wb'],
		'/차단': L['cmd_shut'],
		'/id': L['cmd_id'],
		'/ㅍ': L['cmd_p'],
		'/ㅍㄹ': L['cmd_pro']
	};

	switch (cmd[0].toLowerCase()) {
		case "/ㄱ":
		case "/r":
			if ($data.room) {
				if ($data.room.master == $data.id) $stage.menu.start.trigger('click');
				else $stage.menu.ready.trigger('click');
			}
			break;
		case "/청소":
		case "/cls":
			clearChat();
			break;
		case "/ㄹ":
		case "/f":
			showDialog($stage.dialog.chatLog);
			$stage.chatLog.scrollTop(999999999);
			break;
		case "/귓":
		case "/ㄷ":
		case "/e":
			sendWhisper(cmd[1], cmd.slice(2).join(' '));
			break;
		case "/답":
		case "/ㄷㄷ":
		case "/ee":
			if ($data._recentFrom) {
				sendWhisper($data._recentFrom, cmd.slice(1).join(' '));
			} else {
				notice(L['error_425']);
			}
			break;
		case "/무시":
		case "/wb":
			if (findOnlineUserIdByName(cmd[1]) == $data.id) {
				onMessage({ type: 'error', code: 462 });
				break;
			}
			if (!findOnlineUserIdByName(cmd[1])) {
				onMessage({ type: 'error', code: 424, message: cmd[1] || '' });
				break;
			}
			toggleWhisperBlock(cmd[1]);
			break;
		case "/차단":
		case "/shut":
			c = cmd.slice(1).join(' ');
			if (findOnlineUserIdByName(c) == $data.id) {
				onMessage({ type: 'error', code: 463 });
				break;
			}
			if (!findOnlineUserIdByName(c)) {
				onMessage({ type: 'error', code: 424, message: c || '' });
				break;
			}
			toggleShutBlock(c);
			break;
		case "/id":
			if (cmd[1]) {
				c = 0;
				cmd[1] = cmd.slice(1).join(' ');
				for (i in $data.users) {
					if (getDisplayName($data.users[i]) == cmd[1] || getCallName($data.users[i]) == cmd[1]) {
						notice("[" + (++c) + "] " + formatIdCode(i));
					}
				}
				if (!c) requestUserIdByName(cmd[1], function (res) {
					if (res && res.id) notice("[1] " + formatIdCode(res.id));
					else notice(L['error_405']);
				});
			} else {
				notice(L['myId'] + formatIdCode($data.id));
			}
			break;
		case "/p":
		case "/ㅍ":
			send('ping', { t: Date.now() });
			break;
		case "/ㅍㄹ":
		case "/pro":
			c = cmd.slice(1).join(' ').trim();
			if (!c) {
				notice(L['cmd_nothing']);
				break;
			}
			if (c.startsWith('#')) {
				var userId = c.substring(1).trim();
				if (userId) {
					requestProfile(userId);
					break;
				}
			}
			i = findOnlineUserIdByName(c);
			if (i) {
				requestProfile(i);
				break;
			}
			requestUserIdByName(c, function (res) {
				if (res && res.id) requestProfile(res.id);
				else onMessage({ type: 'error', code: 464, message: c });
			});
			break;
		case "/help":
		case "/ㄷㅇ":
			for (i in CMD) notice(CMD[i], i);
			break;
		default:
			notice(L['cmd_nothing']);
			break;
	}
}
function sendWhisper(target, text) {
	if (text.length) {
		$data._whisper = target;
		send('talk', { whisper: target, value: text }, true);
		chat({ title: "→" + target }, text, true);
	}
}
function formatIdCode(id) {
	var code = "#" + getNickCode(id);

	return $data.admin ? code + " (" + id + ")" : code;
}
function requestUserIdByName(target, callback) {
	if (!target) return callback({ error: 400 });
	$.get("/user-id", { nickname: target }, callback).fail(function () {
		callback({ error: 400 });
	});
}
function findOnlineUserIdByName(target) {
	var id;

	if (!target) return null;
	for (id in $data.users) {
		if (getDisplayName($data.users[id]) == target || getCallName($data.users[id]) == target) return id;
	}
	return null;
}
function toggleWhisperBlock(target) {
	if ($data._wblock.hasOwnProperty(target)) {
		delete $data._wblock[target];
		notice(target + L['wnblocked']);
	} else {
		$data._wblock[target] = true;
		notice(target + L['wblocked']);
	}
}
function toggleShutBlock(target) {
	if ($data._shut.hasOwnProperty(target)) {
		delete $data._shut[target];
		notice(target + L['userNShut']);
	} else {
		$data._shut[target] = true;
		notice(target + L['userShut']);
	}
	localStorage.setItem('_shut', JSON.stringify($data._shut));
}
function tryDict(text, callback, db) {
	var text = text.replace(/[^\sa-zA-Zㄱ-ㅎ0-9가-힣]/g, "");
	var lang = text.match(/[ㄱ-ㅎ가-힣]/) ? 'ko' : 'en';
	db = db || $("#dict-db").val();

	if (text.length < 1) return callback({ error: 404 });
	$.get("/dict/" + text + "?lang=" + lang + "&db=" + db, callback);
}
function processRoom(data) {
	var i, j, key, o;

	data.myRoom = ($data.place == data.room.id) || (data.target == $data.id);
	if (data.myRoom) {
		$target = $data.users[data.target];
		if (data.kickVote) {
			notice(getKickText($target.profile, data.kickVote));
			if ($target.id == data.id) showAlert(L['hasKicked']);
		}
		if (data.room.players.indexOf($data.id) == -1) {
			if ($data.room) if ($data.room.gaming) {
				stopAllSounds();
				clearGame();
				clearBoard();
				$data.practicing = false;
				$data._gaming = false;
				$data._spectate = false;
				$stage.box.room.height(360);
				playBGM('lobby');
			}
			$data.users[$data.id].game.ready = false;
			$data.users[$data.id].game.team = 0;
			$data.users[$data.id].game.form = "J";
			$stage.menu.spectate.removeClass("toggled");
			$stage.menu.ready.removeClass("toggled");
			$data.room = null;
			$data.resulting = false;
			$data._exitReserved = false;
			clearTimeout($data._exitTimer);
			delete $data._exitTimer;
			$data._players = null;
			$data._master = null;
			$data.place = 0;
			if (data.room.practice) {
				delete $data.users[0];
				$data.room = $data._room;
				$data.place = $data._place;
				$data.master = $data.__master;
				$data._players = $data.__players;
				delete $data._room;
			}
		} else {
			if (data.room.practice && !$data.practicing) {
				$data.practicing = true;
				$data._room = $data.room;
				$data._place = $data.place;
				$data.__master = $data.master;
				$data.__players = $data._players;
			}
			if ($data.room) {
				$data._players = $data.room.players.toString();
				$data._master = $data.room.master;
				$data._rTitle = $data.room.title;
				$data._rMode = getRoomModeKey($data.room);
				$data._rLimit = $data.room.limit;
				$data._rRound = $data.room.round;
				$data._rTime = $data.room.time;
			}
			$data.room = data.room;
			$data.place = $data.room.id;
			$data.master = $data.room.master == $data.id;
			if (data.spec && data.target == $data.id) {
				$data._spectate = true;
				$data._gaming = true;
				$data.resulting = false;
				stopAllSounds();
				clearGame();
				clearBoard();
				drawRound();
				if (data.boards) {
					// 십자말풀이 처리
					$data.selectedRound = 1;
					for (i in data.prisoners) {
						key = i.split(',');
						for (j in data.boards[key[0]]) {
							o = data.boards[key[0]][j];
							if (o[0] == key[1] && o[1] == key[2] && o[2] == key[3]) {
								o[4] = data.prisoners[i];
								break;
							}
						}
					}
					$lib.Crossword.roundReady(data, true);
					$lib.Crossword.turnStart(data, true);
				}
				for (i in data.spec) {
					$data.users[i].game.score = data.spec[i];
				}
			}
		}
		if (!data.modify && data.target == $data.id) forkChat();
	}
	if (data.target) {
		if ($data.users[data.target]) {
			if (data.room.players.indexOf(data.target) == -1) {
				$data.users[data.target].place = 0;
			} else {
				$data.users[data.target].place = data.room.id;
			}
		}
	}
	if (!data.room.practice) {
		if (data.room.players.length) {
			$data.setRoom(data.room.id, data.room);
			for (i in data.room.readies) {
				if (!$data.users[i]) continue;
				$data.users[i].game.ready = data.room.readies[i].r;
				$data.users[i].game.team = data.room.readies[i].t;
			}
		} else {
			$data.setRoom(data.room.id, null);
		}
	}
}
function getOnly() {
	return $data.place ? (($data.room.gaming || $data.resulting) ? "for-gaming" : ($data.master ? "for-master" : "for-normal")) : "for-lobby";
}
function updateUI(myRoom, refresh) {
	/*
		myRoom이 undefined인 경우: 상점/결과 확인
		myRoom이 true/false인 경우: 그 외
	*/
	var only = getOnly();
	var i;

	if ($data._replay) {
		if (myRoom === undefined || myRoom) {
			replayStop();
		} else return;
	}
	if ($data._replay) return;
	if (only == "for-gaming" && !myRoom) return;
	if ($data.practicing) only = "for-gaming";

	$(".kkutu-menu button").hide();
	for (i in $stage.box) $stage.box[i].hide();
	$stage.box.me.show();
	$stage.box.chat.show().width(790).height(190);
	$stage.chat.height(120);

	if (only == "for-lobby") {
		$data._ar_first = true;
		$stage.box.userList.show();
		if ($data._shop) {
			$stage.box.roomList.hide();
			$stage.box.shop.show();
		} else {
			$stage.box.roomList.show();
			$stage.box.shop.hide();
		}
		updateUserList(refresh || only != $data._only);
		updateRoomList(refresh || only != $data._only);
		updateMe();
		if ($data._jamsu) {
			clearTimeout($data._jamsu);
			delete $data._jamsu;
		}
	} else if (only == "for-master" || only == "for-normal") {
		$(".team-chosen").removeClass("team-chosen");
		if ($data.users[$data.id].game.ready || $data.users[$data.id].game.form == "S") {
			$stage.menu.ready.addClass("toggled");
			$(".team-selector").addClass("team-unable");
		} else {
			$stage.menu.ready.removeClass("toggled");
			$(".team-selector").removeClass("team-unable");
			$("#team-" + $data.users[$data.id].game.team).addClass("team-chosen");
			if ($data.opts.ar && $data._ar_first) {
				$stage.menu.ready.addClass("toggled");
				$stage.menu.ready.trigger('click');
				$data._ar_first = false;
			}
		}
		$data._shop = false;
		$stage.box.room.show().height(360);
		if (only == "for-master") if ($stage.dialog.inviteList.is(':visible')) updateUserList();
		updateRoom(false);
		updateMe();
	} else if (only == "for-gaming") {
		if ($data._gAnim) {
			$stage.box.room.show();
			$data._gAnim = false;
		}
		$data._shop = false;
		$data._ar_first = true;
		$stage.box.me.hide();
		$stage.box.game.show();
		$(".ChatBox").width(1000).height(140);
		$stage.chat.height(70);
		updateRoom(true);
	}
	$data._only = only;
	setLocation($data.place);
	$(".kkutu-menu ." + only).show();
}
function animModified(cls) {
	var $e = $(cls).removeClass("room-head-modified");

	if ($e[0]) void $e[0].offsetWidth;
	$e.addClass("room-head-modified");
	addTimeout(function () { $(cls).removeClass("room-head-modified"); }, 3000);
}
function checkRoom(modify) {
	if (!$data._players) return;
	if (!$data.room) return;

	var OBJ = {} + '';
	var i, arr = $data._players.split(',');
	var lb = arr.length, la = $data.room.players.length;
	var u;

	for (i in arr) {
		if (arr[i] == OBJ) lb--;
	}
	for (i in $data.room.players) {
		if ($data.room.players[i].robot) la--;
	}
	if (modify) {
		for (i in arr) {
			if (arr[i] != OBJ) $data.users[arr[i]].game.ready = false;
		}
		notice(L['hasModified']);
	}
	if ($data._gaming != $data.room.gaming) {
		if ($data.room.gaming) {
			$("#EnhanceDiag").hide();
			gameReady();
			$data._replay = false;
			startRecord($data.room.game.title);
		} else {
			if ($data._spectate) {
				$stage.dialog.resultSave.hide();
				$data._spectate = false;
				playBGM('lobby');
			} else {
				$stage.dialog.resultSave.show();
				$data.resulting = true;
			}
			clearInterval($data._tTime);
			if ($data._exitReserved) {
				clearTimeout($data._exitTimer);
				$data._exitTimer = setTimeout(doReservedExit, 5000);
			}
		}
	}
	if ($data._master != $data.room.master) {
		u = $data.users[$data.room.master];
		notice(escName(u) + L['hasMaster']);
	}
	$data._players = $data.room.players.toString();
	$data._master = $data.room.master;
	$data._gaming = $data.room.gaming;
	updateExitButton();
}
function needsExitReserve() {
	var seq;

	if ($data.admin || !$data.room || !$data.room.gaming || $data.room.practice || $data.practicing) return false;
	seq = $data.room.game && $data.room.game.seq;
	return !!seq && seq.indexOf($data.id) != -1;
}
function updateExitButton() {
	var $btn = $stage.menu.exit;

	if (!$data._exitLabel) $data._exitLabel = $btn.html();
	if (needsExitReserve()) $btn.html("<i class='fa fa-sign-out'></i>&nbsp;" + L[$data._exitReserved ? 'exitReserveCancel' : 'exitReserve']);
	else $btn.html($data._exitLabel);
	$btn.toggleClass("toggled", !!$data._exitReserved);
}
function doReservedExit() {
	clearTimeout($data._exitTimer);
	delete $data._exitTimer;
	if (!$data._exitReserved) return;
	$data._exitReserved = false;
	updateExitButton();
	if ($data.place) send('leave');
}
function updateMe() {
	var my = $data.users[$data.id];
	var i, gw = 0;
	var lv = getLevel(my.data.score);
	var prev = EXP[lv - 2] || 0;
	var goal = EXP[lv - 1];

	for (i in my.data.record) gw += my.data.record[i][1];
	renderMoremi(".my-image", my.equip);
	// $(".my-image").css('background-image', "url('"+my.profile.image+"')");
	var span = goal - prev;
	var remainExp = Math.max(0, goal - my.data.score);
	var expPercent = span > 0 && isFinite(span) ? (my.data.score - prev) / span * 100 : 100;
	var remainText = isFinite(remainExp) ? commify(Math.round(remainExp)) : "MAX";
	var percentText = isFinite(expPercent) ? Math.max(0, Math.min(100, expPercent)).toFixed(1) + "%" : "100.0%";
	$(".my-stat-level").replaceWith(getLevelImage(my.data.score).addClass("my-stat-level"));
	$(".my-stat-name").text(getDisplayName(my));
	$(".my-stat-record").html(L['globalWin'] + " " + gw + L['W']);
	$(".my-stat-ping").html(commify(my.money) + L['ping']);
	$(".my-okg .graph-bar").width(($data._playTime % 600000) / 6000 + "%");
	$(".my-okg-text").html(prettyTime($data._playTime));
	$(".my-level").html(L['LEVEL'] + " " + lv);
	$(".my-gauge .graph-bar").width((my.data.score - prev) / (goal - prev) * 190);
	$(".my-gauge-text").html(commify(my.data.score) + " / " + commify(goal));

	var buffMap = {};
	for (var part in my.equip) {
		var itemId = my.equip[part];
		var item = $data.shop[itemId];
		if (item && item.options) {
			for (var opt in item.options) {
				if (opt == 'gif') continue;
				if (!buffMap[opt]) buffMap[opt] = 0;
				buffMap[opt] += item.options[opt];
			}
		}
	}
	var buffText = '';
	for (var opt in buffMap) {
		var k = opt.charAt(0);
		var txt = buffMap[opt];
		if (k == 'g') txt = "+" + (txt * 100).toFixed(1) + "%p";
		else if (k == 'h') txt = "+" + txt;
		buffText += L['OPTS_' + opt] + ": " + txt + "<br>";
	}
	var fullText = '현재 레벨' + ": " + lv + " / " + MAX_LEVEL + "<br>" + '다음 레벨업까지' + ": " + remainText + "<br>" + '현재 경험치' + ": " + percentText;
	if (buffText) fullText += "<br><br>" + buffText;
	$("#my-gauge-expl").html(fullText);
}
function prettyTime(time) {
	var min = Math.floor(time / 60000) % 60, sec = Math.floor(time * 0.001) % 60;
	var hour = Math.floor(time / 3600000);
	var txt = [];

	if (hour) txt.push(hour + L['HOURS']);
	if (min) txt.push(min + L['MINUTE']);
	if (!hour) txt.push(sec + L['SECOND']);
	return txt.join(' ');
}
function updateUserList(refresh) {
	var $bar;
	var i, o, len = 0;
	var arr;

	// refresh = true;
	// if(!$stage.box.userList.is(':visible')) return;
	if ($data.opts.su) {
		arr = [];
		for (i in $data.users) {
			len++;
			arr.push($data.users[i]);
		}
		arr.sort(function (a, b) { return b.data.score - a.data.score; });
		refresh = true;
	} else if ($data.opts.usn) {
		arr = [];
		for (i in $data.users) {
			len++;
			arr.push($data.users[i]);
		}
		arr.sort(function (a, b) {
			return getDisplayName(a).localeCompare(getDisplayName(b), 'ko');
		});
		refresh = true;
	} else {
		arr = $data.users;

		for (i in $data.users) len++;
	}
	$stage.lobby.userListTitle.html("<i class='fa fa-users'></i>"
		+ "&lt;<b>" + '서버' + "</b>&gt; "
		+ L['UserList'].replace("FA{users}", "")
		+ " [" + len + L['MN'] + "]");

	if (refresh) {
		$stage.lobby.userList.empty();
		$stage.dialog.inviteList.empty();
		for (i in arr) {
			o = arr[i];
			if (o.robot) continue;

			$stage.lobby.userList.append(userListBar(o));
			if (o.place == 0) $stage.dialog.inviteList.append(userListBar(o, true));
		}
	}
}
function userListBar(o, forInvite) {
	var $R;

	if (forInvite) {
		$R = $("<div>").attr('id', "invite-item-" + o.id).addClass("invite-item users-item")
			.append($("<div>").addClass("jt-image users-image").css('background-image', "url('" + o.profile.image + "')"))
			.append(getLevelImage(o.data.score).addClass("users-level"))
			// .append($("<div>").addClass("jt-image users-from").css('background-image', "url('/img/kkutu/"+o.profile.type+".png')"))
			.append(addNameTag($("<div>").addClass("users-name").text(getDisplayName(o)), o))
			.on('click', function (e) {
				requestInvite($(e.currentTarget).attr('id').slice(12));
			});
	} else {
		$R = $("<div>").attr('id', "users-item-" + o.id).addClass("users-item")
			.append($("<div>").addClass("jt-image users-image").css('background-image', "url('" + o.profile.image + "')"))
			.append(getLevelImage(o.data.score).addClass("users-level"))
			// .append($("<div>").addClass("jt-image users-from").css('background-image', "url('/img/kkutu/"+o.profile.type+".png')"))
			.append(addNameTag($("<div>").addClass("users-name ellipse").text(getDisplayName(o)), o))
			.on('click', function (e) {
				requestProfile($(e.currentTarget).attr('id').slice(11));
			});
	}
	addonNickname($R, o);

	return $R;
}
function addonNickname($R, o) {
	var $text;

	if (o.equip['NIK']) {
		$R.addClass("x-" + o.equip['NIK']);
		$text = $R.hasClass("users-item") ? $R.children(".users-name") : $R;
		$text.contents().filter(function () {
			return this.nodeType == 3 && $.trim(this.nodeValue);
		}).wrap("<label class='x-name-text'></label>");
	}
	if (o.equip['BDG'] == "b1_gm") $R.addClass("x-gm");
	if (o.equip['BDG'] == "b1_subgm") $R.addClass("x-subgm");
}
function roomMatchesFilters(o) {
	return (!$("#room-filter-waiting").prop('checked') || !o.gaming)
		&& (!$("#room-filter-open").prop('checked') || !o.password);
}
function updateRoomList(refresh) {
	var i;
	var len = 0;

	if (!refresh) {
		$(".rooms-create").remove();
		for (i in $data.rooms) {
			if (roomMatchesFilters($data.rooms[i])) len++;
		}
	} else {
		$stage.lobby.roomList.empty();
		for (i in $data.rooms) {
			if (!roomMatchesFilters($data.rooms[i])) continue;
			$stage.lobby.roomList.append(roomListBar($data.rooms[i]));
			len++;
		}
	}
	$stage.lobby.roomListTitle.html(L['RoomList'].replace("FA{bars}", "<i class='fa fa-bars'></i>") + " [" + len + L['GAE'] + "]");

	if (len) {
		$(".rooms-gaming").css('display', $data.opts.ow ? "none" : "");
		$(".rooms-locked").css('display', $data.opts.ou ? "none" : "");
	} else {
		$stage.lobby.roomList.append($stage.lobby.createBanner.clone().on('click', onBanner));
	}
	function onBanner(e) {
		$stage.menu.newRoom.trigger('click');
	}
}
function getRoomColor(id) {
	var h = Math.imul(id ^ (id >>> 16), 0x45d9f3b);
	h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
	return ((h ^ (h >>> 16)) >>> 0) % 4 + 1;
}
function roomListBar(o) {
	var $R, $ch, $mode;
	var opts = getOptions(o.mode, o.opts, o.pq);
	var rule = RULE[MODE[o.mode]];
	
	if ((o.mode === 0 || o.mode === 15) && o.rule) {
		var ruleMap = { sasa: "4-4", samsam: "3-3", sami: "3-2", ii: "2-2" };
		opts.push(ruleMap[o.rule] || o.rule);
	}
	if (o.db && [0, 1, 5, 9, 10, 14, 15].indexOf(o.mode) != -1) {
		opts.push({ g: "기초", p: "표준", u: "복합" }[o.db] || o.db);
	}

	$R = $("<div>").attr('id', "room-" + o.id).addClass("rooms-item")
		.append($("<div>").addClass("rooms-channel channel-" + getRoomColor(o.id)))
		.append($ch = $("<div>").addClass("rooms-number").html(o.id).on('click', function (e) { requestRoomInfo(o.id); }))
		.append($("<div>").addClass("rooms-title ellipse").text(badWords(o.title)))
		.append($("<div>").addClass("rooms-limit").html(o.players.length + " / " + o.limit))
		.append($("<div>").width(270)
			.append($mode = $("<div>").addClass("rooms-mode").html(opts.join(" / ").toString()))
			.append($("<div>").addClass("rooms-round").html(L['rounds'] + " " + ((o.gaming && o.game && o.game.round > 0) ? Math.min(o.game.round, o.round) + " / " + o.round : o.round)))
			.append($("<div>").addClass("rooms-time").html(o.time + L['SECOND']))
		)
		.append($("<div>").addClass("rooms-lock").html(o.password ? "<i class='fa fa-lock'></i>" : "<i class='fa fa-unlock'></i>"))
		.on('click', function (e) {
			if (e.target == $ch.get(0)) return;
			tryJoin($(e.currentTarget).attr('id').slice(5));
		});
	if (o.gaming) $R.addClass("rooms-gaming");
	if (o.password) $R.addClass("rooms-locked");
	if (rule.opts.indexOf("ijp") != -1) {
		$mode.append($("<div>").addClass("expl").html("<h5>" + o.opts.injpick.map(function (item) {
			return L["theme_" + item];
		}).join(", ") + "</h5>"));
		global.expl($R);
	}

	return $R;
}
function normalGameUserBar(o) {
	var $m, $n, $bar;
	var $R = $("<div>").attr('id', "game-user-" + o.id).addClass("game-user")
		.append($m = $("<div>").addClass("moremi game-user-image"))
		.append($("<div>").addClass("game-user-title")
			.append(getLevelImage(o.data.score).addClass("game-user-level"))
			.append($bar = addNameTag($("<div>").addClass("game-user-name ellipse").text(getDisplayName(o)), o))
			.append($("<div>").addClass("expl").html(L['LEVEL'] + " " + getLevel(o.data.score) + "<br>" + escName(o)))
		)
		.append($n = $("<div>").addClass("game-user-score"))
		.on('click', function (e) {
			requestProfile(o.id);
		});
	renderMoremi($m, o.equip);
	global.expl($R);
	addonNickname($bar, o);
	if (o.game.team) $n.addClass("team-" + o.game.team);

	return $R;
}
function miniGameUserBar(o) {
	var $n, $bar;
	var $R = $("<div>").attr('id', "game-user-" + o.id).addClass("game-user")
		.append($("<div>").addClass("game-user-title")
			.append(getLevelImage(o.data.score).addClass("game-user-level"))
			.append($bar = addNameTag($("<div>").addClass("game-user-name ellipse").text(getDisplayName(o)), o))
		)
		.append($n = $("<div>").addClass("game-user-score"))
		.on('click', function (e) {
			requestProfile(o.id);
		});
	if (o.id == $data.id) $bar.addClass("game-user-my-name");
	addonNickname($bar, o);
	if (o.game.team) $n.addClass("team-" + o.game.team);

	return $R;
}
function getAIProfile(level) {
	return {
		title: L['aiLevel' + level] + ' ' + L['robot'],
		image: "/img/kkutu/robot.png"
	};
}
function updateRoom(gaming) {
	var i, o, $r;
	var $y, $z;
	var $m;
	var $bar;
	var rule = RULE[MODE[$data.room.mode]];
	var renderer = (mobile || rule.big) ? miniGameUserBar : normalGameUserBar;
	var spec;
	var arAcc = false, allReady = true;

	setRoomHead($(".RoomBox .product-title"), $data.room);
	setRoomHead($(".GameBox .product-title"), $data.room);
	if (gaming) {
		$r = $(".GameBox .game-body").empty();
		// updateScore(true);
		for (i in $data.room.game.seq) {
			if ($data._replay) {
				o = $rec.users[$data.room.game.seq[i]] || $data.room.game.seq[i];
			} else {
				o = $data.users[$data.room.game.seq[i]] || $data.robots[$data.room.game.seq[i].id] || $data.room.game.seq[i];
			}
			if (o.robot && !o.profile) {
				o.profile = getAIProfile(o.level);
				$data.robots[o.id] = o;
			}
			$r.append(renderer(o));
			updateScore(o.id, o.game.score || 0);
		}
		clearTimeout($data._jamsu);
		delete $data._jamsu;
	} else {
		$r = $(".room-users").empty();
		spec = $data.users[$data.id].game.form == "S";
		// 참가자
		for (i in $data.room.players) {
			o = $data.users[$data.room.players[i]] || $data.room.players[i];
			if (!o.game) continue;

			var prac = o.game.practice ? ('/' + L['stat_practice']) : '';
			var spec = (o.game.form == "S") ? ('/' + L['stat_spectate']) : false;

			if (o.robot) {
				o.profile = getAIProfile(o.level);
				$data.robots[o.id] = o;
			}
			$r.append($("<div>").attr('id', "room-user-" + o.id).addClass("room-user")
				.append($m = $("<div>").addClass("moremi room-user-image"))
				.append($("<div>").addClass("room-user-stat")
					.append($y = $("<div>").addClass("room-user-ready"))
					.append($z = $("<div>").addClass("room-user-team team-" + o.game.team).html($("#team-" + o.game.team).html()))
				)
				.append($("<div>").addClass("room-user-title")
					.append(getLevelImage(o.data.score).addClass("room-user-level"))
					.append($bar = addNameTag($("<div>").addClass("room-user-name").text(getDisplayName(o)), o))
				).on('click', function (e) {
					requestProfile($(e.currentTarget).attr('id').slice(10));
				})
			);
			renderMoremi($m, o.equip);
			if (spec) $z.hide();
			if (o.id == $data.room.master) {
				$y.addClass("room-user-master").html(L['master'] + prac + (spec || ''));
			} else if (spec) {
				$y.addClass("room-user-spectate").html(L['stat_spectate'] + prac);
			} else if (o.game.ready || o.robot) {
				$y.addClass("room-user-readied").html(L['stat_ready']);
				if (!o.robot) arAcc = true;
			} else if (o.game.practice) {
				$y.addClass("room-user-practice").html(L['stat_practice']);
				allReady = false;
			} else {
				$y.html(L['stat_noready']);
				allReady = false;
			}
			addonNickname($bar, o);
		}
		if (arAcc && $data.room.master == $data.id && allReady) {
			if (!$data._jamsu) $data._jamsu = addTimeout(onMasterSubJamsu, 5000);
		} else {
			clearTimeout($data._jamsu);
			delete $data._jamsu;
		}
	}
	if ($stage.dialog.profile.is(':visible')) {
		requestProfile($data._profiled);
	}
}
function onMasterSubJamsu() {
	notice(L['subJamsu']);
	$data._jamsu = addTimeout(function () {
		send('leave');
		showAlert(L['masterJamsu']);
	}, 30000);
}
function updateScore(id, score) {
	var i, o, t;

	if (o = $data["_s" + id]) {
		clearTimeout(o.timer);
		o.$obj = $("#game-user-" + id + " .game-user-score");
		o.goal = score;
	} else {
		o = $data["_s" + id] = {
			$obj: $("#game-user-" + id + " .game-user-score"),
			goal: score,
			now: 0
		};
	}
	animateScore(o);
	/*if(id === true){
		// 팀 정보 초기화
		$data.teams = [];
		for(i=0; i<5; i++) $data.teams.push({ list: [], score: 0 });
		for(i in $data.room.game.seq){
			t = $data.room.game.seq[i];
			o = $data.users[t] || $data.robots[t] || t;
			if(o){
				$data.teams[o.game.team].list.push(t.id ? t.id : t);
				$data.teams[o.game.team].score += o.game.score;
			}
		}
		for(i in $data.room.game.seq){
			t = $data.room.game.seq[i];
			o = $data.users[t] || $data.robots[t] || t;
			updateScore(t.id || t, o.game.score);
		}
	}else{
		o = $data.users[id] || $data.robots[id];
		if(o.game.team){
			t = $data.teams[o.game.team];
			i = $data["_s"+id];
			t.score += score - (i ? i.goal : 0);
		}else{
			t = { list: [ id ], score: score };
		}
		for(i in t.list){
			if(o = $data["_s"+t.list[i]]){
				clearTimeout(o.timer);
				o.$obj = $("#game-user-"+t.list[i]+" .game-user-score");
				o.goal = t.score;
			}else{
				o = $data["_s"+t.list[i]] = {
					$obj: $("#game-user-"+t.list[i]+" .game-user-score"),
					goal: t.score,
					now: 0
				};
			}
			animateScore(o);
		}
		return $("#game-user-" + id);
	}*/
	return $("#game-user-" + id);
}
function animateScore(o) {
	var v = (o.goal - o.now) * Math.min(1, TICK * 0.01);

	if (v < 0.1) v = o.goal - o.now;
	else o.timer = addTimeout(animateScore, TICK, o);

	o.now += v;
	drawScore(o.$obj, Math.round(o.now));
}
function drawScore($obj, score) {
	var i, sc = (score > 99999) ? (zeroPadding(Math.round(score * 0.001), 4) + 'k') : zeroPadding(score, 5);

	$obj.empty();
	for (i = 0; i < sc.length; i++) {
		$obj.append($("<div>").addClass("game-user-score-char").html(sc[i]));
	}
}
function drawMyDress(avGroup) {
	var $view = $("#dress-view");
	var my = $data.users[$data.id];

	renderMoremi($view, my.equip);
	$(".dress-type.selected").removeClass("selected");
	$("#dress-type-all").addClass("selected");
	$("#dress-nickname").val(my.nickname);
	updateFixNick();
	$("#dress-exordial").val(my.exordial);
	drawMyGoods(avGroup || true);
}
function renderGoods($target, preId, filter, equip, onClick) {
	var $item;
	var list = [];
	var obj, q, g, equipped;
	var isAll = filter === true;
	var i;

	$target.empty();
	if (!equip) equip = {};
	for (i in equip) {
		if (!$data.box.hasOwnProperty(equip[i])) $data.box[equip[i]] = { value: 0 };
	}
	for (i in $data.box) list.push({ key: i, obj: iGoods(i), value: $data.box[i] });
	list.sort(function (a, b) {
		var pa = a.key.charAt() == "$", pb = b.key.charAt() == "$";

		if (pa != pb) return pa ? 1 : -1;
		return (a.obj.name < b.obj.name) ? -1 : 1;
	});
	for (i in list) {
		obj = list[i].obj;
		q = list[i].value;
		g = obj.group;
		if (g.substr(0, 3) == "BDG") g = "BDG";
		equipped = (g == "Mhand") ? (equip['Mlhand'] == list[i].key || equip['Mrhand'] == list[i].key) : (equip[getEquipPart(equip, list[i].key, g)] == list[i].key);

		if (typeof q == "number") q = {
			value: q
		};
		if (!q.hasOwnProperty("value") && !equipped) continue;
		if (!isAll) if (filter.indexOf(obj.group) == -1) continue;
		$target.append($item = $("<div>").addClass("dress-item")
			.append(getImage(obj.image).addClass("dress-item-image").html("x" + q.value))
			.append(explainGoods(obj, equipped, q.expire))
		);
		$item.attr('id', preId + "-" + obj._id).on('click', onClick);
		if (equipped) $item.addClass("dress-equipped");
	}
	global.expl($target);
}
function drawMyGoods(avGroup) {
	var equip = $data.users[$data.id].equip || {};
	var filter;
	var isAll = avGroup === true;

	$data._avGroup = avGroup;
	if (isAll) filter = true;
	else {
		filter = (avGroup || "").split(',');
		if (filter.indexOf('Mback') != -1 && filter.indexOf('Mfront') == -1) filter.push('Mfront');
		if (filter.indexOf('Mfront') != -1 && filter.indexOf('Mback') == -1) filter.push('Mback');
	}

	renderGoods($("#dress-goods"), 'dress', filter, equip, function (e) {
		var $target = $(e.currentTarget);
		var id = $target.attr('id').slice(6);
		var item = iGoods(id);
		var isLeft;

		if (e.ctrlKey) {
			if ($target.hasClass("dress-equipped")) return fail(426);
			showConfirm(L['surePayback'] + commify(Math.round((item.cost || 0) * 0.2)) + L['ping'], function () {
				$.post("/payback/" + id, function (res) {
					if (res.error) return fail(res.error);
					send('refresh');
					showAlert(L['painback']);
					$data.box = res.box;
					$data.users[$data.id].money = res.money;

					drawMyDress($data._avGroup);
					updateUI(false);
				});
			});
		} else if (item.group == "PBG") {
			toggleProfileBadge(id);
		} else if (AVAIL_EQUIP.indexOf(item.group) != -1) {
			if (item.group == "Mhand") {
				showHandChoice(function (isLeft) {
					requestEquip(id, isLeft);
				});
			} else {
				requestEquip(id, isLeft);
			}
		} else if (item.group == "ENH") {
			notice(L['enhanceAidHint']);
		} else if (item.group == "CNS") {
			showConfirm(L['sureConsume'], function () {
				$.post("/consume/" + id, function (res) {
					if (res.exp) notice(L['obtainExp'] + ": " + commify(res.exp));
					if (res.money) notice(L['obtainMoney'] + ": " + commify(res.money));
					res.gain.forEach(function (item) { queueObtain(item); });
					$data.box = res.box;
					$data.users[$data.id].data = res.data;
					send('refresh');

					drawMyDress($data._avGroup);
					updateMe();
				});
			});
		}
	});
	markProfileBadges();
}
function getEquipPart(equip, id, group, isLeft) {
	var part;

	if (group.substr(0, 3) == "BDG") return "BDG";
	if (group == "Mhand") return isLeft ? "Mlhand" : "Mrhand";
	for (part in equip) if (equip[part] == id) return part;
	return group;
}
function requestEquip(id, isLeft) {
	var my = $data.users[$data.id];
	var part = getEquipPart(my.equip, id, $data.shop[id].group, isLeft);
	var already = my.equip[part] == id;

	showConfirm(L[already ? 'sureUnequip' : 'sureEquip'] + ": " + L[id][0], function () {
		$.post("/equip/" + id, { isLeft: isLeft }, function (res) {
			if (res.error) return fail(res.error);
			$data.box = res.box;
			my.equip = res.equip;

			drawMyDress($data._avGroup);
			send('refresh');
			updateUI(false);
		});
	});
}
function getBoxCount(id) {
	var bd = $data.box[id];

	return typeof bd == "number" ? bd : ((bd && bd.value) || 0);
}
function filterCFGoods() {
	var q = $.trim($("#cf-search").val() || "");

	$("#cf-goods .dress-item").each(function () {
		$(this).toggle(!q || q.indexOf(this.id.slice(7)) != -1);
	});
}
function drawCharFactory() {
	var $tray = $("#cf-tray");
	var $dict = $("#cf-dict");
	var $rew = $("#cf-reward");
	var $goods = $("#cf-goods");
	var $cost = $("#cf-cost");

	$data._tray = [];
	$dict.empty();
	$rew.empty();
	$cost.html("");
	$stage.dialog.cfCompose.removeClass("cf-composable");

	renderGoods($goods, 'cf', ['PIX', 'PIY', 'PIZ'], null, function (e) {
		var $target = $(e.currentTarget);
		var id = $target.attr('id').slice(3);
		var bd = $data.box[id];
		var i, c = 0;

		if ($data._tray.length >= 6) return fail(435);
		for (i in $data._tray) if ($data._tray[i] == id) c++;
		if (id.slice(4) == "☆" && c) return fail(472);
		if (bd - c > 0) {
			$data._tray.push(id);
			drawCFTray();
		} else {
			fail(434);
		}
	});
	filterCFGoods();
	$data._cfFillWord = function (word) {
		var GRADES = ['WPC', 'WPB', 'WPA'];
		var chars = Array.from(word);
		var tray = [];
		var used = {};
		var i, j, id;

		if (chars.length > 6) return false;
		for (i = 0; i < chars.length; i++) {
			for (j = 0; j < GRADES.length; j++) {
				id = "$" + GRADES[j] + chars[i];
				if (getBoxCount(id) - (used[id] || 0) > 0) break;
			}
			if (j == GRADES.length) return false;
			used[id] = (used[id] || 0) + 1;
			tray.push(id);
		}
		$data._tray = tray;
		drawCFTray();
		return true;
	};
	function trayEmpty() {
		$tray.html($("<h4>").css('padding-top', "8px").width("100%").html(L['cfTray']));
	}
	function drawCFTray() {
		var LEVEL = { 'WPC': 1, 'WPB': 2, 'WPA': 3 };
		var gd, word = "";
		var level = 0;

		$tray.empty();
		$(".cf-tray-selected").removeClass("cf-tray-selected");
		$data._tray.forEach(function (item) {
			gd = iGoods(item);
			word += item.slice(4);
			level += LEVEL[item.slice(1, 4)];
			$tray.append($("<div>").addClass("jt-image")
				.css('background-image', "url(" + gd.image + ")")
				.attr('id', "cf-tray-" + item)
				.on('click', onTrayClick)
			);
			$("#cf-\\" + item).addClass("cf-tray-selected");
		});
		$dict.html(L['searching']);
		$rew.empty();
		$stage.dialog.cfCompose.removeClass("cf-composable");
		$cost.html("");
		tryDict(word, function (res) {
			var blend = false;

			if (res.error) {
				if (word.length == 3 && word.indexOf("☆") == -1) {
					blend = true;
					$dict.html(L['cfBlend']);
				} else return $dict.html(L['wpFail_' + res.error]);
			}
			viewReward(word, level, blend);
			$stage.dialog.cfCompose.addClass("cf-composable");
			if (!res.error) $dict.html(processWord(res.word, res.mean, res.theme, res.type.split(',')));
		}, "p");
		if (word == "") trayEmpty();
	}
	function viewReward(text, level, blend) {
		$.get("/cf/" + text + "?l=" + level + "&b=" + (blend ? "1" : ""), function (res) {
			if (res.error) return fail(res.error);

			$rew.empty();
			res.data.forEach(function (item) {
				var bd = iGoods(item.key);
				var rt = (item.rate >= 1) ? L['cfRewAlways'] : ((item.rate * 100).toFixed(1) + '%');

				$rew.append($("<div>").addClass("cf-rew-item")
					.append($("<div>").addClass("jt-image cf-rew-image")
						.css('background-image', "url(" + bd.image + ")")
					)
					.append($("<div>").width(100)
						.append($("<div>").width(100).html(bd.name))
						.append($("<div>").addClass("cf-rew-value").html("x" + item.value))
					)
					.append($("<div>").addClass("cf-rew-rate").html(rt))
				);
			});
			$cost.html(L['cfCost'] + ": " + res.cost + L['ping']);
		});
	}
	function onTrayClick(e) {
		var id = $(e.currentTarget).attr('id').slice(8);
		var bi = $data._tray.indexOf(id);

		if (bi == -1) return;
		$data._tray.splice(bi, 1);
		drawCFTray();
	}
	trayEmpty();
}
function getRankChangeCell(change) {
	var $td = $("<td>").addClass("ranking-change");

	if (change === null || change === undefined) return $td.addClass("ranking-new").text("NEW");
	if (change > 0) return $td.addClass("ranking-up").append($("<i>").addClass("fa fa-long-arrow-up"), " " + change);
	if (change < 0) return $td.addClass("ranking-down").append($("<i>").addClass("fa fa-long-arrow-down"), " " + (-change));
	return $td.text("-");
}
function drawLeaderboard(data) {
	var $board = $stage.dialog.lbTable.empty();
	var fr = data.data[0] ? data.data[0].rank : 0;
	var page = (data.page || Math.floor(fr / 20)) + 1;

	data.data.forEach(function (item, index) {
		var profile = $data.users[item.id];

		if (profile) profile = profile.profile.title || profile.profile.name;
		else if (item.nickname) profile = item.nickname;
		else profile = L['hidden'];

		item.score = Number(item.score);
		$board.append($("<tr>").attr('id', "ranking-" + item.id)
			.addClass("ranking-" + (item.rank + 1))
			.append($("<td>").html(item.rank + 1))
			.append($("<td>")
				.append(getLevelImage(item.score).addClass("ranking-image"))
				.append($("<label>").css('padding-top', 2).html(getLevel(item.score)))
			)
			.append(addNameTag($("<td>").addClass("ranking-name").text(profile), $data.users[item.id] || item).on('click', function () {
				requestProfile(item.id);
			}))
			.append($("<td>").html(commify(item.score)))
			.append(getRankChangeCell(item.change))
		);
	});
	$("#ranking-" + $data.id).addClass("ranking-me");
	$stage.dialog.lbPage.html(L['page'] + " " + page);
	$stage.dialog.lbPrev.attr('disabled', page <= 1);
	$stage.dialog.lbNext.attr('disabled', data.data.length < 15);
	$stage.dialog.lbMe.attr('disabled', !!$data.guest);
	$data._lbpage = page - 1;
}
function updateCommunity() {
	var i, o, p, memo;
	var len = 0;

	$stage.dialog.commFriends.empty();
	for (i in $data.friends) {
		len++;
		memo = $data.friends[i];
		o = $data._friends[i] || {};
		p = ($data.users[i] || {}).profile;

		$stage.dialog.commFriends.append(
			$("<div>").addClass("cf-item").attr('id', "cfi-" + i)
				.append($("<div>").addClass("cfi-status cfi-stat-" + (o.server ? 'on' : 'off')))
				.append($("<div>").addClass("cfi-name ellipse").text(p ? (p.title || p.name) : L['hidden']))
				.append($("<div>").addClass("cfi-memo ellipse").text(memo))
				.append(
					$("<div>").addClass("cfi-menu")
						.append($("<i>").addClass("fa fa-pencil").on('click', requestEditMemo))
						.append($("<i>").addClass("fa fa-remove").on('click', requestRemoveFriend))
				)
		);
	}

	function requestEditMemo(e) {
		var id = $(e.currentTarget).parent().parent().attr('id').slice(4);
		var _memo = $data.friends[id];
		var memo = prompt(L['friendEditMemo'], _memo);

		if (!memo) return;
		send('friendEdit', { id: id, memo: memo }, true);
	}
	function requestRemoveFriend(e) {
		var id = $(e.currentTarget).parent().parent().attr('id').slice(4);
		var memo = $data.friends[id];

		if ($data._friends[id] && $data._friends[id].server) return fail(455);
		showConfirm(memo + "(#" + id.substr(0, 5) + ")\n" + L['friendSureRemove'], function () {
			send('friendRemove', { id: id }, true);
		});
	}
	if (!len) $stage.dialog.commFriends.append($("<div>").addClass("comm-empty").html(L['friendEmpty']));
	$("#comm-count-friends").html("(" + len + ")");
}
function updateFriendRequests() {
	var reqs = $data._friendReqs || {};
	var len = 0;
	var i;

	$stage.dialog.commRequests.empty();
	for (i in reqs) {
		len++;
		$stage.dialog.commRequests.append(
			$("<div>").addClass("cfr-item").attr('id', "cfr-" + i)
				.append($("<div>").addClass("cfr-name ellipse").text(reqs[i]))
				.append(
					$("<div>").addClass("cfr-menu")
						.append($("<i>").addClass("fa fa-check").on('click', respondFriendRequest(i, true)))
						.append($("<i>").addClass("fa fa-remove").on('click', respondFriendRequest(i, false)))
				)
		);
	}
	if (!len) $stage.dialog.commRequests.append($("<div>").addClass("comm-empty").html(L['friendRequestEmpty']));
	$("#comm-count-requests").html(len ? "(" + len + ")" : "");

	function respondFriendRequest(id, res) {
		return function () {
			delete $data._friendReqs[id];
			send('friendAddRes', { from: id, res: res }, true);
			updateFriendRequests();
		};
	}
}
function requestRoomInfo(id) {
	var o = $data.rooms[id];
	var $pls = $("#ri-players").empty();

	$data._roominfo = id;
	$("#RoomInfoDiag .dialog-title").html(id + L['sRoomInfo']);
	$("#ri-title").html((o.password ? "<i class='fa fa-lock'></i>&nbsp;" : "") + o.title.replaceAll(/\<|\>|\"|\'|\%|\;|\(|\)|\&|\+|\-/g, ""));
	$("#ri-mode").html(L['mode' + MODE[o.mode]]);
	$("#ri-round").html(o.round + ", " + o.time + L['SECOND']);
	$("#ri-limit").html(o.players.length + " / " + o.limit);
	o.players.forEach(function (p, i) {
		var $p, $moremi, $row;
		var rd = o.readies[p] || {};
		var user = $data.users[p];

		p = user || NULL_USER;
		if (o.players[i].robot) {
			p = { profile: { title: L['robot'] }, equip: { robot: true }, data: { score: 0 } };
		} else rd.t = rd.t || 0;

		$pls.append($row = $("<div>").addClass("ri-player")
			.append($moremi = $("<div>").addClass("moremi rip-moremi"))
			.append($p = addNameTag($("<div>").addClass("ellipse rip-title").text(getDisplayName(p)), p))
			.append($("<div>").addClass("rip-team team-" + rd.t).html($("#team-" + rd.t).html()))
			.append($("<div>").addClass("rip-form").html(L['pform_' + rd.f]))
		);
		if (p.id == o.master) $p.prepend($("<label>").addClass("rip-master").html("[" + L['master'] + "]&nbsp;"));
		$p.prepend(getLevelImage(p.data.score).addClass("profile-level rip-level"));

		renderMoremi($moremi, p.equip);
		if (user) $row.addClass("ri-player-link").on('click', function () {
			requestProfile(user.id);
		});
	});
	showDialog($stage.dialog.roomInfo);
	$stage.dialog.roomInfo.show();
}
function requestProfile(id) {
	var o = $data.users[id] || $data.robots[id];
	var $rec = $("#profile-record").empty();
	var $pi, $ex, defaultProfileHeight = $stage.dialog.profile.data("default-height");
	var i;

	if (!o) {
		$.ajax({
			url: '/user/' + id,
			method: 'GET',
			success: function (data) {
				if (data.error) {
					notice(L['error_405']);
					return;
				}
				showOfflineProfile(data, id);
			},
			error: function () {
				notice(L['error_405']);
			}
		});
		return;
	}

	if (!defaultProfileHeight) {
		defaultProfileHeight = $stage.dialog.profile.css("height");
		$stage.dialog.profile.data("default-height", defaultProfileHeight);
	}
	$("#ProfileDiag .dialog-title").text(getDisplayName(o) + L['sProfile']);
	$stage.dialog.profile.css("height", o.robot ? "180px" : defaultProfileHeight);
	$(".profile-record").toggle(!o.robot);
	$(".profile-head").empty().append($pi = $("<div>").addClass("moremi profile-moremi"))
		.append($("<div>").addClass("profile-head-item")
			.append(getImage(o.profile.image).addClass("profile-image"))
			.append($("<div>").addClass("profile-title ellipse").text(getDisplayName(o))
				.append($("<label>").addClass("profile-tag").text(o.admin ? " " : " " + getNameTag(o)))
			)
		)
		.append($("<div>").addClass("profile-head-item")
			.append(getLevelImage(o.data.score).addClass("profile-level"))
			.append($("<div>").addClass("profile-level-text").html(L['LEVEL'] + " " + (i = getLevel(o.data.score))))
			.append($("<div>").addClass("profile-score-text").html(commify(o.data.score) + " / " + commify(EXP[i - 1]) + L['PTS']))
		)
		.append($ex = $("<div>").addClass("profile-head-item profile-exordial ellipse").text(badWords(o.exordial || ""))
			.append($("<div>").addClass("expl").css({ 'white-space': "normal", 'width': 300, 'font-size': "11px" }).text(o.exordial))
		);
	if (o.robot) {
		$stage.dialog.profileLevel.show();
		$stage.dialog.profileLevel.prop('disabled', $data.id != $data.room.master);
		$("#profile-place").html($data.room.id + L['roomNumber']);
	} else {
		$stage.dialog.profileLevel.hide();
		$("#profile-place").html(o.place ? (o.place + L['roomNumber']) : L['lobby']);
		getRecordOrder(o.data.record).forEach(function (i) {
			var r = o.data.record[i];
			var winRate = r[0] > 0 ? ((r[1] / r[0]) * 100).toFixed(2) : "0.00";

			$rec.append($("<div>").addClass("profile-record-field")
				.append($("<div>").addClass("profile-field-name").html(L['mode' + i]))
				.append($("<div>").addClass("profile-field-record").html(r[0] + L['P'] + " " + r[1] + L['W']))
				.append($("<div>").addClass("profile-field-wr").html(winRate + "%"))
				.append($("<div>").addClass("profile-field-score").html(commify(r[2]) + L['PTS']))
			);
		});
		renderMoremi($pi, o.equip);
	}
	$data._profiled = id;
	drawProfileBadges(id);
	$stage.dialog.profileKick.hide();
	$stage.dialog.profileShut.hide();
	$stage.dialog.profileDress.hide();
	$stage.dialog.profileWhisper.hide();
	$stage.dialog.profileHandover.hide();
	$stage.dialog.profileReport.hide();
	$stage.dialog.profileFriend.hide();
	$stage.dialog.profileCopyId.toggle(!o.robot);

	if ($data.id == id) {
		$stage.dialog.profileDress.show();
	}
	else if (!o.robot) {
		$stage.dialog.profileShut.show();
		var targetName = o.profile.title || o.profile.name;
		if ($data._shut.hasOwnProperty(targetName)) {
			$stage.dialog.profileShut.text(L['liftshut']);
		} else {
			$stage.dialog.profileShut.text(L['shut']);
		}
		$stage.dialog.profileWhisper.show();
		$stage.dialog.profileReport.show();
		if (!isFriend(id)) $stage.dialog.profileFriend.show();
	}
	if ($data.room) {
		if ($data.id != id && $data.id == $data.room.master) {
			$stage.dialog.profileKick.show();
			if (!o.robot) $stage.dialog.profileHandover.show();
			if (!o.robot) $stage.dialog.profileReport.show();
		}
	}
	showDialog($stage.dialog.profile);
	$stage.dialog.profile.show();
	global.expl($ex);
}
function isFriend(id) {
	return !!($data.friends && $data.friends.hasOwnProperty(id));
}
function showOfflineProfile(o, id) {
	var $rec = $("#profile-record").empty();
	var $pi, $ex;
	var i;

	$("#ProfileDiag .dialog-title").text(getDisplayName(o) + L['sProfile']);
	$(".profile-head").empty().append($pi = $("<div>").addClass("moremi profile-moremi"))
		.append($("<div>").addClass("profile-head-item")
			.append(getImage(o.profile.image).addClass("profile-image"))
			.append($("<div>").addClass("profile-title ellipse").text(getDisplayName(o))
				.append($("<label>").addClass("profile-tag").text(" " + getNameTag(o)))
			)
		)
		.append($("<div>").addClass("profile-head-item")
			.append(getLevelImage(o.data.score).addClass("profile-level"))
			.append($("<div>").addClass("profile-level-text").html(L['LEVEL'] + " " + (i = getLevel(o.data.score))))
			.append($("<div>").addClass("profile-score-text").html(commify(o.data.score) + " / " + commify(EXP[i - 1]) + L['PTS']))
		)
		.append($ex = $("<div>").addClass("profile-head-item profile-exordial ellipse").text(badWords(o.exordial || ""))
			.append($("<div>").addClass("expl").css({ 'white-space': "normal", 'width': 300, 'font-size': "11px" }).text(o.exordial))
		);

	$stage.dialog.profileLevel.hide();
	$("#profile-place").html(L['offline'] || "오프라인");

	getRecordOrder(o.data.record).forEach(function (i) {
		var r = o.data.record[i];
		var winRate = r[0] > 0 ? ((r[1] / r[0]) * 100).toFixed(2) : "0.00";

		$rec.append($("<div>").addClass("profile-record-field")
			.append($("<div>").addClass("profile-field-name").html(L['mode' + i]))
			.append($("<div>").addClass("profile-field-record").html(r[0] + L['P'] + " " + r[1] + L['W']))
			.append($("<div>").addClass("profile-field-wr").html(winRate + "%"))
			.append($("<div>").addClass("profile-field-score").html(commify(r[2]) + L['PTS']))
		);
	});
	renderMoremi($pi, o.equip);

	$data._profiled = id;
	$data._profiled_obj = o;
	drawProfileBadges(id);
	$stage.dialog.profileKick.hide();
	$stage.dialog.profileShut.hide();
	$stage.dialog.profileDress.hide();
	$stage.dialog.profileWhisper.hide();
	$stage.dialog.profileHandover.hide();
	$stage.dialog.profileReport.hide();
	$stage.dialog.profileFriend.hide();
	$stage.dialog.profileCopyId.toggle(!o.robot);

	if ($data.id == id) {
		$stage.dialog.profileDress.show();
	} else {
		$stage.dialog.profileShut.show();
		var targetName = o.profile.title || o.profile.name;
		if ($data._shut.hasOwnProperty(targetName)) {
			$stage.dialog.profileShut.text(L['liftshut']);
		} else {
			$stage.dialog.profileShut.text(L['shut']);
		}
		if (!isFriend(id)) $stage.dialog.profileFriend.show();
	}

	showDialog($stage.dialog.profile);
	$stage.dialog.profile.show();
	global.expl($ex);
}
function requestInvite(id) {
	var nick;

	if (id != "AI") {
		nick = getDisplayName($data.users[id]);
		showConfirm(escapeHtml(String(nick)) + L['sureInvite'], function () {
			send('invite', { target: id });
		});
	} else {
		send('invite', { target: id, level: Number($("#invite-robot-level").val()) });
	}
}
function checkFailCombo(id) {
	if (!$data._replay && $data.lastFail == $data.id && $data.id == id) {
		$data.failCombo++;
		if ($data.failCombo == 1) notice(L['trollWarning']);
		if ($data.failCombo > 1) {
			send('leave');
			fail(437);
		}
	} else {
		$data.failCombo = 0;
	}
	$data.lastFail = id;
}
function clearGame() {
	if ($data._spaced) $lib.Typing.spaceOff();
	clearInterval($data._tTime);
	$data._relay = false;
}
function gameReady() {
	var i, u;
	var rule = RULE[MODE[$data.room.mode]];

	for (i in $data.room.players) {
		if ($data._replay) {
			var playerId = typeof $data.room.players[i] === 'string' ? $data.room.players[i] : $data.room.players[i].id;
			u = $rec.users[playerId];
			if (!u) u = { game: { score: 0 } };
		} else {
			u = $data.users[$data.room.players[i]] || $data.robots[$data.room.players[i].id];
		}
		if (u && u.game) {
			u.game.score = 0;
		}
		delete $data["_s" + $data.room.players[i]];
	}
	delete $data.lastFail;
	$data.failCombo = 0;
	$data._spectate = $data.room.game.seq.indexOf($data.id) == -1;
	$data._gAnim = true;
	$stage.box.room.show().height(360).animate({ 'height': 1 }, 500);
	$stage.box.game.height(1).animate({ 'height': 410 }, 500);
	stopBGM();
	$stage.dialog.resultSave.attr('disabled', false);
	clearBoard();
	if (rule && rule.big) {
		$(".jjoriping,.rounds,.game-body").addClass(getBigClass());
		$stage.game.items.hide();
		if (rule.rule == "Crossword") $stage.game.cwcmd.show().css('opacity', 0);
		else if (rule.rule == "PictureQuiz") $stage.game.pqcmd.show().css('visibility', "hidden");
		else $stage.game.bb.empty().show().css('visibility', "hidden");
	}
	$stage.game.display.html(L['soon']);
	playSound('game_start');
	forkChat();
	addTimeout(function () {
		$stage.box.room.height(360).hide();
		scrollChat();
	}, 500);
}
function replayPrevInit() {
	var i;

	$data.room.players = [];

	if (!$data.room.game) $data.room.game = {};
	if (!$data.room.game.seq) {
		$data.room.game.seq = [];
		$data.room.game.title = [];
		for (i in $rec.players) {
			$data.room.game.seq.push($rec.players[i].id);
		}
	}

	for (i in $data.room.game.seq) {
		var seqItem = $data.room.game.seq[i];
		if (typeof seqItem === 'object' && seqItem.game) {
			seqItem.game.score = 0;
		}
	}

	$rec.users = {};
	for (i in $rec.players) {
		var id = $rec.players[i].id;
		var rd = $rec.readies[id] || {};
		var po = id;
		var u;

		if ($rec.players[i].robot) {
			u = $rec.users[id] = { robot: true, game: { score: 0, team: rd.t } };
			po = $rec.players[i];
			po.game = { score: 0, team: rd.t };
		} else {
			u = $rec.users[id] = { game: { score: 0, team: rd.t } };
		}
		$data.room.players.push(po);
		u.id = po;
		u.profile = $rec.players[i];
		u.data = u.profile.data;
		u.equip = u.profile.equip;
	}
	$data._rf = 0;
}
function replayReady() {
	var i;

	replayStop();
	$data._replay = true;
	$data.room = {
		title: $rec.title,
		players: [],
		events: [],
		time: $rec.roundTime,
		round: $rec.round,
		mode: $rec.mode,
		limit: $rec.limit,
		game: $rec.game,
		opts: $rec.opts,
		readies: $rec.readies
	};
	replayPrevInit();
	for (i in $rec.events) {
		$data.room.events.push($rec.events[i]);
	}
	$stage.box.userList.hide();
	$stage.box.roomList.hide();
	$stage.box.game.show();
	$stage.dialog.replay.hide();
	gameReady();
	updateRoom(true);
	$data.$gp = $(".GameBox .product-title").empty()
		.append($data.$gpt = $("<div>").addClass("game-replay-title"))
		.append($data.$gpc = $("<div>").addClass("game-replay-controller")
			.append($("<button>").html(L['replayNext']).on('click', replayNext))
			.append($("<button>").html(L['replayPause']).on('click', replayPause))
			.append($("<button>").html(L['replayPrev']).on('click', replayPrev))
		);
	$data._gpp = L['replay'] + " - " + (new Date($rec.time)).toLocaleString();
	$data._gtt = $data.room.events[$data.room.events.length - 1].time;
	$data._eventTime = 0;
	$data._rt = addTimeout(replayTick, 2000);
	$data._rprev = 0;
	$data._rpause = false;
	replayStatus();
}
function replayPrev(e) {
	var ev = $data.room.events[--$data._rf];
	var c;
	var to;

	if (!ev) return;
	c = ev.time;
	do {
		if (!(ev = $data.room.events[--$data._rf])) break;
	} while (c - ev.time < 1000);

	to = $data._rf - 1;
	replayPrevInit();
	c = $data.muteEff;
	$data.muteEff = true;
	for (i = 0; i < to; i++) {
		replayTick();
	}
	$(".deltaScore").remove();
	$data.muteEff = c;
	replayTick();
	/*var pev, ev = $data.room.events[--$data._rf];
	var c;
	
	if(!ev) return;
	
	c = ev.time;
	clearTimeout($data._rt);
	do{
		if(ev.data.type == 'turnStart'){
			$(".game-user-current").removeClass("game-user-current");
			if((pev = $data.room.events[$data._rf - 1]).data.profile) $("#game-user-" + pev.data.profile.id).addClass("game-user-current");
		}
		if(ev.data.type == 'turnEnd'){
			$stage.game.chain.html(--$data.chain);
			if(ev.data.profile){
				addScore(ev.data.profile.id, -(ev.data.score + ev.data.bonus));
				updateScore(ev.data.profile.id, getScore(ev.data.profile.id));
			}
		}
		if(!(ev = $data.room.events[--$data._rf])) break;
	}while(c - ev.time < 1000);
	if($data._rf < 0) $data._rf = 0;
	if(ev) if(ev.data.type == 'roundReady'){
		$(".game-user-current").removeClass("game-user-current");
	}
	replayTick(true);*/
}
function replayPause(e) {
	var p = $data._rpause = !$data._rpause;

	$(e.target).html(p ? L['replayResume'] : L['replayPause']);
}
function replayNext(e) {
	clearTimeout($data._rt);
	replayTick();
}
function replayStatus() {
	$data.$gpt.html($data._gpp
		+ " (" + ($data._eventTime * 0.001).toFixed(1) + L['SECOND']
		+ " / " + ($data._gtt * 0.001).toFixed(1) + L['SECOND']
		+ ")"
	);
}
function replayTick(stay) {
	var event = $data.room.events[$data._rf];
	var args, i;

	clearTimeout($data._rt);
	if (!stay) $data._rf++;
	if (!event) {
		replayStop();
		return;
	}
	if ($data._rpause) {
		$data._rf--;
		return $data._rt = addTimeout(replayTick, 100);
	}
	args = event.data;
	if (args.hint) args.hint = { _id: args.hint };
	if (args.type == 'chat') args.timestamp = $rec.time + event.time;

	onMessage(args);

	$data._eventTime = event.time;
	replayStatus();
	if ($data.room.events.length > $data._rf) $data._rt = addTimeout(replayTick,
		$data.room.events[$data._rf].time - event.time
	);
	else replayStop();
}
function replayStop() {
	delete $data.room;
	$data._replay = false;
	$stage.box.room.height(360);
	clearTimeout($data._rt);
	updateUI();
	playBGM('lobby');
}
function startRecord(title) {
	var i, u;

	$rec = {
		version: $data.version,
		me: $data.id,
		players: [],
		events: [],
		title: $data.room.title,
		roundTime: $data.room.time,
		round: $data.room.round,
		mode: $data.room.mode,
		limit: $data.room.limit,
		game: $data.room.game ? {
			seq: ($data.room.game.seq ? ($data.room.game.seq.slice ? $data.room.game.seq.slice(0) : Object.assign([], $data.room.game.seq)) : []),
			title: ($data.room.game.title ? ($data.room.game.title.slice ? $data.room.game.title.slice(0) : Object.assign([], $data.room.game.title)) : [])
		} : { seq: [], title: [] },
		opts: $data.room.opts,
		readies: $data.room.readies,
		time: (new Date()).getTime()
	};
	for (i in $data.room.players) {
		var o;

		u = $data.users[$data.room.players[i]] || $data.room.players[i];
		o = { id: u.id, score: 0 };
		if (u.robot) {
			o.id = u.id;
			o.robot = true;
			o.data = { score: 0 };
			u = { profile: getAIProfile(u.level) };
		} else {
			o.data = u.data;
			o.equip = u.equip;
		}
		o.title = "#" + u.id; // u.profile.title;
		// o.image = u.profile.image;
		$rec.players.push(o);
	}
	$data._record = true;
}
function stopRecord() {
	$data._record = false;
}
function recordEvent(data) {
	if ($data._replay) return;
	if (!$rec) return;
	var i, _data = data;

	if (!data.hasOwnProperty('type')) return;
	if (data.type == "room") return;
	if (data.type == "obtain") return;
	data = {};
	for (i in _data) data[i] = _data[i];
	if (data.profile) data.profile = { id: data.profile.id, title: "#" + data.profile.id };
	if (data.user) data.user = { id: data.user.profile.id, profile: { id: data.user.profile.id, title: "#" + data.user.profile.id }, data: { score: 0 }, equip: {} };

	$rec.events.push({
		data: data,
		time: (new Date()).getTime() - $rec.time
	});
}
function getBigClass() {
	var rule = $data.room && RULE[MODE[$data.room.mode]];

	if (!rule || !rule.big) return "";
	return rule.rule == "PictureQuiz" ? "pq" : "cw";
}
function clearBoard(keepBig) {
	$data._relay = false;
	loading();
	$stage.game.here.hide();
	$stage.dialog.result.hide();
	$stage.dialog.dress.hide();
	$stage.dialog.charFactory.hide();
	$(".jjoriping,.rounds,.game-body").removeClass(["cw", "pq"].filter(function (c) { return !keepBig || c != getBigClass(); }).join(" "));
	$stage.box.game.removeClass("venezia-mode");
	$stage.game.chain.after($stage.game.round);
	$stage.game.display.empty();
	$stage.game.chain.hide();
	$stage.game.hints.empty().hide();
	$stage.game.cwcmd.hide();
	$stage.game.pqcmd.hide();
	$stage.game.bb.hide().css('visibility', "");
	$stage.game.round.empty();
	$stage.game.history.empty();
	$stage.game.items.show().css('opacity', 0);
	$(".jjo-turn-time .graph-bar").width(0).css({ 'float': "", 'text-align': "", 'background-color': "" });
	$(".jjo-round-time .graph-bar").width(0).css({ 'float': "", 'text-align': "" }).removeClass("round-extreme");
	$(".game-user-bomb").removeClass("game-user-bomb");
}
function drawRound(round) {
	var i;

	$stage.game.round.empty();
	for (i = 0; i < $data.room.round; i++) {
		$stage.game.round.append($l = $("<label>").html($data.room.game.title[i]));
		if ((i + 1) == round) $l.addClass("rounds-current");
	}
}
function turnGoing() {
	route("turnGoing");
}
function turnHint(data) {
	route("turnHint", data);
}
function turnError(code, text) {
	$stage.game.display.empty().append($("<label>").addClass("game-fail-text")
		.text((L['turnError_' + code] ? (L['turnError_' + code] + ": ") : "") + text)
	);
	playSound('fail');
	clearTimeout($data._fail);
	$data._fail = addTimeout(function () {
		$stage.game.display.html($data._char);
	}, 1800);
}
function getScore(id) {
	if ($data._replay) {
		if ($rec.users && $rec.users[id] && $rec.users[id].game) {
			return $rec.users[id].game.score;
		}
		return 0;
	}
	var player = $data.users[id] || $data.robots[id];
	return player && player.game ? player.game.score : 0;
}
function addScore(id, score) {
	if ($data._replay) {
		if ($rec.users && $rec.users[id] && $rec.users[id].game) {
			$rec.users[id].game.score += score;
		}
	}
	else {
		var player = $data.users[id] || $data.robots[id];
		if (player && player.game) player.game.score += score;
	}
}
function drawObtainedScore($uc, $sc) {
	$uc.append($sc);
	addTimeout(function () { $sc.remove(); }, 2000);

	return $uc;
}
function turnEnd(id, data) {
	route("turnEnd", id, data);
}
function roundEnd(result, data) {
	if (!data) data = {};
	var i, o, r;
	var $b = $(".result-board").empty();
	var $o, $p;
	var lvUp, sc;
	var addit, addp;

	clearInterval($data._tTime);
	$data._relay = false;
	stopBGM();
	$(".result-me-expl").empty();
	$stage.game.display.html(L['roundEnd']);
	$data._resultPage = 1;
	$data._result = null;
	for (i in result) {
		r = result[i];
		if ($data._replay) {
			o = $rec.users[r.id];
		} else {
			o = $data.users[r.id];
		}
		if (!o) {
			o = NULL_USER;
		}
		if (!o.data) continue;
		if (!r.reward) continue;

		r.reward.score = $data._replay ? 0 : Math.round(r.reward.score);
		lvUp = getLevel(sc = o.data.score) > getLevel(o.data.score - r.reward.score);

		$b.append($o = $("<div>").addClass("result-board-item")
			.append($p = $("<div>").addClass("result-board-rank").html(r.rank + 1))
			.append(getLevelImage(sc).addClass("result-board-level"))
			.append(addNameTag($("<div>").addClass("result-board-name").text(getDisplayName(o)), o))
			.append($("<div>").addClass("result-board-score")
				.html(data.scores ? (L['avg'] + " " + commify(data.scores[r.id]) + L['kpm']) : (commify(r.score || 0) + L['PTS']))
			)
			.append($("<div>").addClass("result-board-reward").html(r.reward.score ? ("+" + commify(r.reward.score)) : "-"))
			.append($("<div>").addClass("result-board-lvup").css('display', lvUp ? "block" : "none")
				.append($("<i>").addClass("fa fa-arrow-up"))
				.append($("<div>").html(L['lvUp']))
			)
		);
		if (o.game.team) $p.addClass("team-" + o.game.team);
		if (r.id == $data.id) {
			r.exp = o.data.score - r.reward.score;
			r.level = getLevel(r.exp);
			$data._result = r;
			$o.addClass("result-board-me");
			$(".result-me-expl").append(explainReward(r.reward._score, r.reward._money, r.reward._blog));
		}
	}
	$(".result-me").css('opacity', 0);
	$data._coef = 0;
	if ($data._result) {
		addit = $data._result.reward.score - $data._result.reward._score;
		addp = $data._result.reward.money - $data._result.reward._money;

		$data._result._exp = $data._result.exp;
		$data._result._score = $data._result.reward.score;
		$data._result._bonus = addit;
		$data._result._boing = $data._result.reward._score;
		$data._result._addit = addit;
		$data._result._addp = addp;

		if (addit > 0) {
			addit = "<label class='result-me-bonus'>(+" + commify(addit) + ")</label>";
		} else addit = "";
		if (addp > 0) {
			addp = "<label class='result-me-bonus'>(+" + commify(addp) + ")</label>";
		} else addp = "";

		notice(L['scoreGain'] + ": " + commify($data._result.reward.score) + ", " + L['moneyGain'] + ": " + commify($data._result.reward.money));
		$(".result-me").css('opacity', 1);
		$(".result-me-score").html(L['scoreGain'] + " +" + commify($data._result.reward.score) + addit);
		$(".result-me-money").html(L['moneyGain'] + " +" + commify($data._result.reward.money) + addp);
	}
	function roundEndAnimation(first) {
		var v, nl;
		var going;

		$data._result.goal = EXP[$data._result.level - 1];
		$data._result.before = EXP[$data._result.level - 2] || 0;
		/*if(first){
			$data._result._before = $data._result.before;
		}*/
		if ($data._result.reward.score > 0) {
			v = $data._result.reward.score * $data._coef;
			if (v < 0.05 && $data._coef) v = $data._result.reward.score;

			$data._result.reward.score -= v;
			$data._result.exp += v;
			nl = getLevel($data._result.exp);
			if ($data._result.level != nl) {
				$data._result._boing -= $data._result.goal - $data._result._exp;
				$data._result._exp = $data._result.goal;
				playSound('lvup');
			}
			$data._result.level = nl;

			addTimeout(roundEndAnimation, 50);
		}
		going = $data._result.exp - $data._result._exp;
		draw('before', $data._result._exp, $data._result.before, $data._result.goal);
		draw('current', Math.min(going, $data._result._boing), 0, $data._result.goal - $data._result.before);
		draw('bonus', Math.max(0, going - $data._result._boing), 0, $data._result.goal - $data._result.before);

		$(".result-me-level-body").html($data._result.level);
		$(".result-me-score-text").html(commify(Math.round($data._result.exp)) + " / " + commify($data._result.goal));
	}
	function draw(phase, val, before, goal) {
		$(".result-me-" + phase + "-bar").width((val - before) / (goal - before) * 100 + "%");
	}
	function explainReward(orgX, orgM, list) {
		var $sb, $mb;
		var $R = $("<div>")
			.append($("<h4>").html(L['scoreGain']))
			.append($sb = $("<div>"))
			.append($("<h4>").html(L['moneyGain']))
			.append($mb = $("<div>"));

		row($sb, L['scoreOrigin'], orgX);
		row($mb, L['moneyOrigin'], orgM);
		list.forEach(function (item) {
			var from = item.charAt(0);
			var type = item.charAt(1);
			var target = item.slice(2, 5);
			var value = Number(item.slice(5));
			var $t, vtx, org;

			if (target == 'EXP') $t = $sb, org = orgX;
			else if (target == 'MNY') $t = $mb, org = orgM;

			if (type == 'g') vtx = "+" + (org * value).toFixed(1);
			else if (type == 'h') vtx = "+" + Math.floor(value);

			row($t, L['bonusFrom_' + from], vtx);
		});
		function row($t, h, b) {
			$t.append($("<h5>").addClass("result-me-blog-head").html(h))
				.append($("<h5>").addClass("result-me-blog-body").html(b));
		}
		return $R;
	}
	addTimeout(function () {
		showDialog($stage.dialog.result);
		if ($data._result) roundEndAnimation(true);
		$stage.dialog.result.css('opacity', 0).animate({ opacity: 1 }, 500);
		addTimeout(function () {
			$data._coef = 0.05;
		}, 500);
	}, 2000);
	stopRecord();
}
function drawRanking(ranks) {
	var $b = $(".result-board").empty();
	var $o, $v;
	var me;

	$data._resultPage = 2;
	if (!ranks) return $stage.dialog.resultOK.trigger('click');
	for (i in ranks.list) {
		r = ranks.list[i];
		o = $data.users[r.id] || {
			profile: { title: L['hidden'] }
		};
		me = r.id == $data.id;

		$b.append($o = $("<div>").addClass("result-board-item")
			.append($("<div>").addClass("result-board-rank").html(r.rank + 1))
			.append(getLevelImage(r.score).addClass("result-board-level"))
			.append(addNameTag($("<div>").addClass("result-board-name").text(getDisplayName(o)), o))
			.append($("<div>").addClass("result-board-score").html(commify(r.score) + L['PTS']))
			.append($("<div>").addClass("result-board-reward").html(""))
			.append($v = $("<div>").addClass("result-board-lvup").css('display', me ? "block" : "none")
				.append($("<i>").addClass("fa fa-arrow-up"))
				.append($("<div>").html(ranks.prev - r.rank))
			)
		);

		if (me) {
			if (ranks.prev - r.rank <= 0) $v.hide();
			$o.addClass("result-board-me");
		}
	}
}
function kickVoting(target) {
	var op = $data.users[target].profile;

	$("#kick-vote-text").text((op.title || op.name) + L['kickVoteText']);
	$data.kickTime = 10;
	$data._kickTime = 10;
	$data._kickTimer = addTimeout(kickVoteTick, 1000);
	showDialog($stage.dialog.kickVote);
}
function kickVoteTick() {
	$(".kick-vote-time .graph-bar").width($data.kickTime / $data._kickTime * 300);
	if (--$data.kickTime > 0) $data._kickTimer = addTimeout(kickVoteTick, 1000);
	else $stage.dialog.kickVoteY.trigger('click');
}
var SHOP_NEW_TERM = 14 * 24 * 60 * 60 * 1000;

function loadShop() {
	var $body = $("#shop-shelf");

	$body.html(L['LOADING']);
	processShop(function (res) {
		$body.empty();
		if ($data.guest) res.error = 423;
		if (res.error) {
			$stage.menu.shop.trigger('click');
			return fail(res.error);
		}
		res.goods.forEach(function (item, index, my) {
			if (item.cost < 0) return;
			var url = iImage(false, item);
			var eq = item.group == "SET" ? null : shopPreviewEquip(item);
			var $cost = $("<div>").addClass("goods-cost").html(commify(item.cost) + L['ping']);
			var $img;

			if (Date.now() - item.updatedAt < SHOP_NEW_TERM) $cost.prepend($("<label>").addClass("goods-new").html("NEW"));
			if (eq) {
				$img = $("<div>").addClass("moremi goods-image goods-moremi");
				renderMoremi($img, eq);
			} else {
				$img = $("<div>").addClass("jt-image goods-image").css('background-image', "url(" + url + ")");
			}
			$body.append($("<div>").attr('id', "goods_" + item._id).addClass("goods")
				.append($img)
				.append($("<div>").addClass("goods-title ellipse").html(iName(item._id)))
				.append($cost)
				.append(explainGoods(item, false, null, true))
				.on('click', onGoods));
		});
		sortShop();
		global.expl($body);
	});
	$(".shop-type.selected").removeClass("selected");
	$("#shop-type-all").addClass("selected");
}
function sortShop() {
	var by = $("[name=shop-sort]:checked").val();
	var $body = $("#shop-shelf");

	Object.keys($data.shop).map(function (id) {
		return $data.shop[id];
	}).filter(function (item) {
		return item.cost >= 0;
	}).sort(function (a, b) {
		var d = 0;

		if (by == "cheap") d = a.cost - b.cost;
		else if (by == "expensive") d = b.cost - a.cost;
		else if (by == "name") d = iName(a._id).localeCompare(iName(b._id), 'ko');
		return d || b.updatedAt - a.updatedAt;
	}).forEach(function (item) {
		$body.append(document.getElementById("goods_" + item._id));
	});
	$body.scrollTop(0);
}
function getSetItems(item) {
	if (item.group != "SET") return [];
	return ((item.options || {}).items || []).filter(function (id) { return $data.shop[id]; });
}
function shopPreviewEquip(item) {
	var g = item.group;
	var eq = {};

	if (g == "SET") getSetItems(item).forEach(function (id) {
		var sub = $data.shop[id];

		if (sub.group == "Mhand") eq[eq.Mlhand ? "Mrhand" : "Mlhand"] = id;
		else $.extend(eq, shopPreviewEquip(sub));
	});
	else if (g == "Mhand") eq.Mlhand = item._id;
	else if (g.slice(0, 3) == "BDG") eq.BDG = item._id;
	else if (g == "Mskin") eq.Mskin = item._id;
	else if (g.charAt(0) == "M" && MOREMI_PART.indexOf(g.slice(1)) != -1) eq[g] = item._id;
	else return null;

	return eq;
}
function filterShop(by, query) {
	var isAll = by === true;
	var $o, obj;
	var i;

	query = (query || "").toLowerCase();
	if (!isAll) by = by.split(',');
	for (i in $data.shop) {
		obj = $data.shop[i];
		if (obj.cost < 0) continue;
		$o = $("#goods_" + i);
		if ((!isAll && by.indexOf(obj.group) == -1) || (query && iName(obj._id).toLowerCase().indexOf(query) == -1)) $o.hide();
		else $o.show();
	}
}
function drawProfileBadges(id) {
	var $b = $("#profile-badges").empty();

	$.get("/profile-badge/" + encodeURIComponent(id), function (res) {
		var i, bid;

		if ($data._profiled != id || !res || res.error) return;
		$b.empty();
		for (i = 0; i < 3; i++) {
			bid = res.badges[i];
			if (bid && $data.shop[bid]) $b.append(getImage(iImage(bid)).addClass("profile-badge").append(explainGoods(iGoods(bid), false, null, true)));
		}
		global.expl($b);
	});
}
function loadProfileBadges(callback) {
	$.get("/profile-badge/" + encodeURIComponent($data.id), function (res) {
		if (!res || res.error) return;
		$data.profileBadges = res.badges;
		if (callback) callback();
	});
}
function markProfileBadges() {
	($data.profileBadges || []).forEach(function (bid) {
		if (bid) $(document.getElementById("dress-" + bid)).addClass("dress-equipped");
	});
}
function toggleProfileBadge(id) {
	var on = ($data.profileBadges || []).indexOf(id) != -1;

	showConfirm(L[on ? 'sureUnequip' : 'sureEquip'] + ": " + L[id][0], function () {
		$.post("/profile-badge/" + encodeURIComponent(id), function (res) {
			if (res.error) return fail(res.error);
			$data.profileBadges = res.badges;
			drawMyDress($data._avGroup);
			if ($data._profiled == $data.id) drawProfileBadges($data.id);
		});
	});
}
function checkNicknameSetup() {
	$.get('/nickname/setup', function (res) {
		if (!res || res.error || !res.required) return;
		$("#nickname-setup-input").val("");
		$("#NicknameSetupCover").show();
		showDialog($("#NicknameSetupDiag"), true);
		$("#nickname-setup-input").focus();
	});
}
function getEnhanceLevel(id) {
	return ($data.enhance && $data.enhance.levels[id]) || 0;
}
function isEnhanceOption(key) {
	return !!$data.enhance && $data.enhance.options.indexOf(key) != -1;
}
function getEnhancedOption(id, key, value, level) {
	if (!isEnhanceOption(key)) return value;
	return value * (1 + $data.enhance.bonus * level);
}
function formatEnhanceOption(key, value) {
	if (key.charAt(0) == 'g') return "+" + (value * 100).toFixed(1) + "%p";
	return "+" + Number(value.toFixed(2));
}
function loadEnhance(callback) {
	$.get('/enhance', function (res) {
		if (res.error) return;
		$data.enhance = res;
		if (callback) callback();
	});
}
function drawEnhance() {
	var my = $data.users[$data.id];
	var $goods = $("#enhance-goods");

	var equipped = {};
	var part;

	for (part in (my.equip || {})) equipped[my.equip[part]] = true;
	renderGoods($goods, 'enhance', true, {}, function (e) {
		var id = $(e.currentTarget).attr('id').slice(8);

		$goods.children(".cf-tray-selected").removeClass("cf-tray-selected");
		if ($data._enhSel == id) {
			$data._enhSel = null;
		} else {
			$data._enhSel = id;
			$(e.currentTarget).addClass("cf-tray-selected");
		}
		drawEnhanceInfo();
	});
	$goods.children(".dress-item").each(function () {
		var id = this.id.slice(8);
		var opts = iGoods(id).options || {};
		var ok = false;
		var k;

		for (k in opts) if (isEnhanceOption(k)) ok = true;
		if (!ok || equipped[id]) return $(this).remove();
		if (id == $data._enhSel) $(this).addClass("cf-tray-selected");
	});
	drawEnhanceInfo();
}
function getBoxCount(id) {
	var bd = ($data.box || {})[id];

	if (!bd) return 0;
	return Number(typeof bd == "object" ? bd.value : bd) || 0;
}
function getAidValue(id, key) {
	var v = Number((($data.shop[id] || {}).options || {})[key]);

	return (isNaN(v) || v < 0) ? 0 : Math.min(1, v);
}
function drawEnhanceAids(level) {
	var cfg = $data.enhance || {};
	var R = { rate: 0, safe: 0 };

	if (!$data._enhAid) $data._enhAid = { rate: false, safe: false };
	[['rate', 'enhRate', 'eRate'], ['safe', 'enhSafe', 'eSafe']].forEach(function (a) {
		var key = a[0], id = a[1];
		var have = $data.shop[id] ? getBoxCount(id) : 0;
		var locked = level === null || !have || (key == 'safe' && level < cfg.destroyLevel);
		var $box = $("#enhance-aid-" + key + "-box");
		var on;

		if (locked) $data._enhAid[key] = false;
		on = $data._enhAid[key];
		$("#enhance-aid-" + key).prop('disabled', locked).prop('checked', on);
		$box.toggleClass("disabled", locked).toggleClass("checked", on);
		$("#enhance-aid-" + key + "-count").text(
			(key == 'safe' && level !== null && level < cfg.destroyLevel && have)
				? L['enhanceAidSafeOnly'].replace("{V1}", cfg.destroyLevel)
				: L['enhanceAidHave'] + " " + commify(have)
		);
		if (on) R[key] = getAidValue(id, a[2]);
	});
	return R;
}
function drawEnhanceInfo() {
	var my = $data.users[$data.id];
	var id = $data._enhSel;
	var $before = $("#enhance-before").empty();
	var $after = $("#enhance-after").empty();
	var $cost = $("#enhance-cost").removeClass("cf-composable");
	var $ok = $("#enhance-ok").prop('disabled', true);
	var cfg = $data.enhance;
	var obj, level, cost, aid, rate, destroy;

	if (!cfg || !id || !document.getElementById("enhance-" + id)) {
		$data._enhSel = null;
		$before.append($("<div>").addClass("comm-empty").html(L['enhanceSelect']));
		$cost.html("-");
		drawEnhanceAids(null);
		return;
	}
	obj = iGoods(id);
	level = getEnhanceLevel(id);
	appendEnhanceView($before, obj, level);
	if (level >= cfg.max) {
		$after.append($("<div>").addClass("comm-empty").html(L['enhanceMax']));
		$cost.html(L['enhanceMax']);
		drawEnhanceAids(null);
		return;
	}
	appendEnhanceView($after, obj, level + 1);
	cost = cfg.cost[level];
	aid = drawEnhanceAids(level);
	rate = Math.min(1, cfg.rate[level] + aid.rate);
	destroy = cfg.destroy[level] * (1 - aid.safe);
	$cost.html(L['enhanceCost'] + " " + commify(cost) + L['ping'] + " / " + L['enhanceRate'] + " " + Math.round(rate * 100) + "%"
		+ (level >= cfg.destroyLevel ? " / " + L['enhanceDestroyRate'] + " " + Number(((1 - rate) * destroy * 100).toFixed(1)) + "%" : ""));
	if (my.money >= cost) {
		$cost.addClass("cf-composable");
		$ok.prop('disabled', false);
	}

	function appendEnhanceView($t, obj, lv) {
		var k;

		$t.append(getImage(obj.image).addClass("cf-rew-image"))
			.append($("<div>").addClass("enhance-name ellipse").text(iName(obj._id) + (lv ? " (+" + lv + ")" : "")));
		for (k in obj.options) {
			if (!isEnhanceOption(k)) continue;
			$t.append($("<div>").addClass("enhance-opt").html(L['OPTS_' + k] + " " + formatEnhanceOption(k, getEnhancedOption(obj._id, k, obj.options[k], lv))));
		}
	}
}
function explainGoods(item, equipped, expire, plain) {
	var i;
	var level = plain ? 0 : getEnhanceLevel(item._id);
	var $R = $("<div>").addClass("expl dress-expl")
		.append($("<div>").addClass("dress-item-title").html(iName(item._id) + (level ? " (+" + level + ")" : "") + (equipped ? L['equipped'] : "")))
		.append($("<div>").addClass("dress-item-group").html(L['GROUP_' + item.group]))
		.append($("<div>").addClass("dress-item-expl").html(iDesc(item._id)));
	var $opts = $("<div>").addClass("dress-item-opts");
	var txt;

	if (item.term) $R.append($("<div>").addClass("dress-item-term").html(Math.floor(item.term / 86400) + L['DATE'] + " " + L['ITEM_TERM']));
	if (expire) $R.append($("<div>").addClass("dress-item-term").html((new Date(expire * 1000)).toLocaleString() + L['ITEM_TERMED']));
	for (i in item.options) {
		if (i == "gif" || i == "items") continue;
		var k = i.charAt(0);

		txt = getEnhancedOption(item._id, i, item.options[i], level);
		if (i == "eRate") txt = "+" + Math.round(txt * 100) + "%p";
		else if (i == "eSafe") txt = "-" + Math.round(txt * 100) + "%";
		else if (k == 'g') txt = "+" + (txt * 100).toFixed(1) + "%p";
		else if (k == 'h') txt = "+" + (typeof txt == "number" ? Number(txt.toFixed(2)) : txt);

		$opts.append($("<label>").addClass("item-opts-head").html(L['OPTS_' + i]))
			.append($("<label>").addClass("item-opts-body").html(txt))
			.append($("<br>"));
	}
	getSetItems(item).forEach(function (id) {
		$opts.append($("<label>").addClass("item-opts-head").html(L['GROUP_' + $data.shop[id].group]))
			.append($("<label>").addClass("item-opts-body").html(txt = iName(id)))
			.append($("<br>"));
	});
	if (txt) $R.append($opts);
	return $R;
}
function processShop(callback) {
	var i;

	$.get("/shop", function (res) {
		$data.shop = {};
		for (i in res.goods) {
			res.goods[i].options = res.goods[i].options || {};
			$data.shop[res.goods[i]._id] = res.goods[i];
		}
		if (callback) callback(res);
	});
}
function onGoods(e) {
	var id = $(e.currentTarget).attr('id').slice(6);
	var $obj = $data.shop[id];
	var my = $data.users[$data.id];
	var ping = my.money;
	var after = ping - $obj.cost;
	var $oj;
	var spt = L['surePurchase'];
	var i, ceq = {};

	if ($data.box) if ($data.box[id] || getSetItems($obj).some(function (v) { return $data.box[v]; })) spt = L['alreadyGot'] + " " + spt;
	showDialog($stage.dialog.purchase, true);
	$("#purchase-ping-before").html(commify(ping) + L['ping']);
	$("#purchase-ping-cost").html(commify($obj.cost) + L['ping']);
	$("#purchase-item-name").html(L[id][0]);
	$oj = $("#purchase-ping-after").html(commify(after) + L['ping']);
	$("#purchase-item-desc").html((after < 0) ? L['notEnoughMoney'] : spt);
	for (i in my.equip) ceq[i] = my.equip[i];
	if ($obj.group == "SET") $.extend(ceq, shopPreviewEquip($obj));
	else ceq[getEquipPart(ceq, id, $obj.group, Math.random() < 0.5)] = id;

	renderMoremi("#moremi-after", ceq);

	$data._sgood = id;
	$stage.dialog.purchaseOK.attr('disabled', after < 0);
	if (after < 0) {
		$oj.addClass("purchase-not-enough");
	} else {
		$oj.removeClass("purchase-not-enough");
	}
}
function vibrate(level) {
	if ($data.opts.dv) return;
	if (level < 1) return;

	$("#Middle").css('padding-top', level);
	addTimeout(function () {
		$("#Middle").css('padding-top', 0);
		addTimeout(vibrate, 50, level * 0.7);
	}, 50);
}
function pushDisplay(text, mean, theme, wc) {
	var len;
	var mode = MODE[$data.room.mode];
	var isKKT = mode == "KKT" || mode == "KAT";
	var isRev = mode == "KAP" || mode == "KAT";
	var beat = BEAT[len = text.length];
	var ta, kkt;
	var i, j = 0;
	var $l;
	var tick = $data.turnTime / 96;
	var sg = $data.turnTime / 12;

	$stage.game.display.empty();
	if (beat) {
		ta = 'As' + $data._speed;
		beat = beat.split("");
	} else if (RULE[mode].lang == "en" && len < 10) {
		ta = 'As' + $data._speed;
	} else {
		ta = 'Al';
		vibrate(len);
	}
	kkt = 'K' + $data._speed;

	if (beat) {
		for (i in beat) {
			if (beat[i] == "0") continue;

			$stage.game.display.append($l = $("<div>")
				.addClass("display-text")
				.css({ 'float': isRev ? "right" : "left", 'margin-top': -6, 'font-size': 36 })
				.hide()
				.html(isRev ? text.charAt(len - j - 1) : text.charAt(j))
			);
			j++;
			addTimeout(function ($l, snd) {
				var anim = { 'margin-top': 0 };

				playSound(snd);
				if ($l.html() == $data.mission) {
					playSound('mission');
					$l.css({ 'color': "#66FF66" });
					anim['font-size'] = 24;
				} else {
					anim['font-size'] = 20;
				}
				$l.show().animate(anim, 100);
			}, Number(i) * tick, $l, ta);
		}
		i = $stage.game.display.children("div").get(0);
		$(i).css(isRev ? 'margin-right' : 'margin-left', ($stage.game.display.width() - 20 * len) * 0.5);
	} else {
		j = "";
		if (isRev) for (i = 0; i < len; i++) {
			addTimeout(function (t) {
				playSound(ta);
				if (t == $data.mission) {
					playSound('mission');
					j = "<label style='color: #66FF66;'>" + t + "</label>" + j;
				} else {
					j = t + j;
				}
				$stage.game.display.html(j);
			}, Number(i) * sg / len, text[len - i - 1]);
		}
		else for (i = 0; i < len; i++) {
			addTimeout(function (t) {
				playSound(ta);
				if (t == $data.mission) {
					playSound('mission');
					j += "<label style='color: #66FF66;'>" + t + "</label>";
				} else {
					j += t;
				}
				$stage.game.display.html(j);
			}, Number(i) * sg / len, text[i]);
		}
	}
	addTimeout(function () {
		for (i = 0; i < 3; i++) {
			addTimeout(function (v) {
				if (isKKT) {
					if (v == 1) return;
					else playSound('kung');
				}
				(beat ? $stage.game.display.children(".display-text") : $stage.game.display)
					.css('font-size', 21)
					.animate({ 'font-size': 20 }, tick);
			}, i * tick * 2, i);
		}
		addTimeout(pushHistory, tick * 4, text, mean, theme, wc);
		if (!isKKT) playSound(kkt);
	}, sg);
}
function pushHint(hint) {
	var v = processWord("", hint);
	var $obj;

	$stage.game.hints.append(
		$obj = $("<div>").addClass("hint-item")
			.append($("<label>").html(v))
			.append($("<div>").addClass("expl").css({ 'white-space': "normal", 'width': 200 }).html(v.html()))
	);
	if (!mobile) $obj.width(0).animate({ width: 215 });
	global.expl($obj);
}
function pushHistory(text, mean, theme, wc) {
	var $v, $w, $x;
	var wcs = wc ? wc.split(',') : [], wd = {};
	var val;
	var displayText = text.replace(/</g, '〈').replace(/>/g, '〉');

	$stage.game.history.prepend($v = $("<div>")
		.addClass("ellipse history-item")
		.width(0)
		.animate({ width: 200 })
		.html(text)
	);
	$w = $stage.game.history.children();
	if ($w.length > 6) {
		$w.last().remove();
	}
	val = processWord(text, mean, theme, wcs);
	/*val = mean;
	if(theme) val = "<label class='history-theme-c'>&lt;" + theme + "&gt;</label> " + val;*/

	wcs.forEach(function (item) {
		if (wd[item]) return;
		if (!L['class_' + item]) return;
		wd[item] = true;
		$v.append($("<label>").addClass("history-class").html(L['class_' + item]));
	});
	$v.append($w = $("<div>").addClass("history-mean ellipse").append(val))
		.append($x = $("<div>").addClass("expl").css({ 'width': 200, 'white-space': "normal" })
			.html("<h5 style='color: #FFFFFF; margin-bottom: 4px;'>" + displayText + "</h5><h5 style='color: #BBBBBB;'>" + val.html() + "</h5>")
		);
	global.expl($v);
}
function processNormal(word, mean) {
	return $("<label>").addClass("word").html(mean);
}
function processWord(word, _mean, _theme, _wcs) {
	if (!_mean || _mean.indexOf("＂") == -1) return processNormal(word, _mean);
	var $R = $("<label>").addClass("word");
	var means = _mean.split(/＂[0-9]+＂/).slice(1).map(function (m1) {
		return (m1.indexOf("［") == -1) ? [[m1]] : m1.split(/［[0-9]+］/).slice(1).map(function (m2) {
			return m2.split(/（[0-9]+）/).slice(1);
		});
	});
	var types = _wcs ? _wcs.map(function (_wc) {
		return L['class_' + _wc];
	}) : [];
	var themes = _theme ? _theme.split(',').map(function (_t) {
		return L['theme_' + _t];
	}) : [];
	var ms = means.length > 1;

	means.forEach(function (m1, x1) {
		var $m1 = $("<label>").addClass("word-m1");
		var m1s = m1.length > 1;

		if (ms) $m1.append($("<label>").addClass("word-head word-m1-head").html(x1 + 1));
		m1.forEach(function (m2, x2) {
			var $m2 = $("<label>").addClass("word-m2");
			var m2l = m2.length;
			var m2s = m2l > 1;
			var tl = themes.splice(0, m2l);

			if (m1s) $m2.append($("<label>").addClass("word-head word-m2-head").html(x2 + 1));
			m2.forEach(function (m3, x3) {
				var $m3 = $("<label>").addClass("word-m3");
				var _t = tl.shift();

				if (m2s) $m3.append($("<label>").addClass("word-head word-m3-head").html(x3 + 1));
				if (_t) $m3.append($("<label>").addClass("word-theme").html(_t));
				$m3.append($("<label>").addClass("word-m3-body").html(formMean(m3)));

				$m2.append($m3);
			});
			$m1.append($m2);
		});
		$R.append($m1);
	});
	function formMean(v) {
		return v.replace(/\$\$[^\$]+\$\$/g, function (item) {
			var txt = item.slice(2, item.length - 2)
				.replace(/\^\{([^\}]+)\}/g, "<sup>$1</sup>")
				.replace(/_\{([^\}]+)\}/g, "<sub>$1</sub>")
				.replace(/\\geq/g, "≥")
				;

			return "<equ>" + txt + "</equ>";
		})
			.replace(/\*\*([^\*]+)\*\*/g, "<sup>$1</sup>")
			.replace(/\*([^\*]+)\*/g, "<sub>$1</sub>");
	}
	return $R;
}
function getCharText(char, subChar, wordLength) {
	var res = char + (subChar ? ("(" + subChar + ")") : "");

	if (wordLength) res += "<label class='jjo-display-word-length'>(" + wordLength + ")</label>";

	return res;
}
function getRequiredScore(lv) {
	return Math.round(
		(!(lv % 5) * 0.3 + 1) * (!(lv % 15) * 0.4 + 1) * (!(lv % 45) * 0.5 + 1) * (
			120 + Math.floor(lv / 5) * 60 + Math.floor(lv * lv / 225) * 120 + Math.floor(lv * lv / 2025) * 180
		)
	);
}
function getLevel(score) {
	var i, l = EXP.length;

	for (i = 0; i < l; i++) if (score < EXP[i]) break;
	return i + 1;
}
function getLevelImage(score) {
	var lv = getLevel(score) - 1;
	var lX = (lv % 25) * -100;
	var lY = Math.floor(lv * 0.04) * -100;

	// return getImage("/img/kkutu/lv/lv" + zeroPadding(lv+1, 4) + ".png");
	return $("<div>").css({
		'float': "left",
		'background-image': "url('/img/kkutu/lv/newlv.png')",
		'background-position': lX + "% " + lY + "%",
		'background-size': "2560%"
	});
}
function getImage(url) {
	return $("<div>").addClass("jt-image").css('background-image', "url('" + url + "')");
}
function getOptions(mode, opts, pq, hash) {
	var R = [L["mode" + MODE[mode]]];
	var i, k;

	for (i in OPTIONS) {
		k = OPTIONS[i].name.toLowerCase();
		if (opts[k]) R.push(L['opt' + OPTIONS[i].name]);
	}
	if (MODE[mode] == "KPQ") {
		switch (pq.order) {
			case "correct":
				R.push("맞힌사람");
				break;
			case "order":
				R.push("순서대로");
				break;
			case "random":
				R.push("무작위로");
				break;
		}
		switch (pq.wordlength) {
			case "short":
				R.push("짧음");
				break;
			case "normal":
				R.push("보통");
				break;
			case "long":
				R.push("긺");
				break;
			case "random":
				R.push("랜덤");
				break;
		}
	}
	if (hash) R.push((opts.injpick || []).join('|'), (opts.speedquizpick || []).join('|'));

	return hash ? R.toString() : R;
}
function getRecordOrder(record) {
	var order = $("#room-mode option").map(function () { return MODE[this.value]; }).get();

	return order.filter(function (key) { return record[key]; })
		.concat(Object.keys(record).filter(function (key) { return order.indexOf(key) == -1; }));
}
function getRoomModeKey(room) {
	return getOptions(room.mode, room.opts, room.pq, true) + "/" + (room.rule || "") + "/" + (room.db || "");
}
function setRoomHead($obj, room) {
	var opts = getOptions(room.mode, room.opts, room.pq);
	var rule = RULE[MODE[room.mode]];
	var $rm, expl = [];

	if ((room.mode === 0 || room.mode === 15) && room.rule) {
		var ruleMap = { sasa: "4-4", samsam: "3-3", sami: "3-2", ii: "2-2" };
		var ruleText = ruleMap[room.rule] || room.rule;
		opts.push(ruleText);
	}
	if (room.db && [0, 1, 5, 9, 10, 14, 15].indexOf(room.mode) != -1) {
		opts.push({ g: "기초", p: "표준", u: "복합" }[room.db] || room.db);
	}

	$obj.empty()
		.append($("<h5>").addClass("room-head-number").html("[" + (room.practice ? L['practice'] : room.id) + "]"))
		.append($("<h5>").addClass("room-head-title").text(badWords(room.title)))
		.append($rm = $("<h5>").addClass("room-head-mode").html(opts.join(" / ")))
		.append($("<h5>").addClass("room-head-limit").html((mobile ? "" : (L['players'] + " ")) + room.players.length + " / " + room.limit))
		.append($("<h5>").addClass("room-head-round").html(L['rounds'] + " " + room.round))
		.append($("<h5>").addClass("room-head-time").html(room.time + L['SECOND']));

	expl.push($("<div>").text(opts.join(" / ")));
	if (rule.opts.indexOf("ijp") != -1) {
		expl.push($("<div>").text(room.opts.injpick.map(function (item) {
			return L["theme_" + item];
		}).join(", ")));
	}
	if (rule.opts.indexOf("sqj") != -1) {
		expl.push($("<div>").text(room.opts.speedquizpick.map(function (item) {
			return L["speedquiz_" + item];
		}).join(", ")));
	}
	$rm.append($("<div>").addClass("expl room-head-expl").append(expl));
	global.expl($obj);
}
function loadSounds(list, callback) {
	$data._lsRemain = list.length;

	list.forEach(function (v) {
		getAudio(v.key, v.value, callback);
	});
}
function getAudio(k, url, cb) {
	var req = new XMLHttpRequest();

	req.open("GET", /*($data.PUBLIC ? "http://jjo.kr" : "") +*/ url);
	req.responseType = "arraybuffer";
	req.onload = function (e) {
		if (audioContext) audioContext.decodeAudioData(e.target.response, function (buf) {
			$sound[k] = buf;
			done();
		}, onErr); else onErr();
	};
	function onErr(err) {
		$sound[k] = new AudioSound(url);
		done();
	}
	function done(){
		if(--$data._lsRemain == 0){
			if(cb) cb();
		}else loading(L['loadRemain'] + $data._lsRemain);
	}
	function AudioSound(url) {
		var my = this;

		this.audio = new Audio(url);
		this.audio.load();
		this.start = function () {
			my.audio.play();
		};
		this.stop = function () {
			my.audio.currentTime = 0;
			my.audio.pause();
		};
	}
	req.send();
}
function playBGM(key) {
	if ($data.bgm) $data.bgm.stop();
	return $data.bgm = playSound(key === "lobby" ? $("#bgm-select").val() : key, true)
}
function stopBGM() {
	if ($data.bgm) {
		$data.bgm.stop();
		delete $data.bgm;
	}
}
function getSoundCategory(key) {
	var ingameSounds = {
		'T0': true, 'T1': true, 'T2': true, 'T3': true, 'T4': true, 'T5': true,
		'T6': true, 'T7': true, 'T8': true, 'T9': true, 'T10': true, 'jaqwi': true, 'JaqwiF': true
	};
	return ingameSounds[key] ? 'ingame' : (key === 'lobby' || key === 'original' || key === 'lobbyseol' || key === 'ending' || key === 'museum' || key === 'inthepool' || key === 'enchanted' || key === 'freedomdive' ? 'bgm' : 'effect');
}
function playSound(key, loop) {
	var src, sound;
	var category = getSoundCategory(key);
	var mute = (category === 'bgm' && $data.muteBGM) || (category === 'effect' && $data.muteEff) || (category === 'ingame' && $data.muteIngame);

	sound = $sound[key] || $sound.missing;

	var vol;
	if (category === 'bgm') {
		vol = $data.BGMVolume;
	} else if (category === 'ingame') {
		vol = $data.IngameVolume;
	} else {
		vol = $data.EffectVolume;
	}
	if (vol === undefined || vol === null || !isFinite(vol)) vol = 0.5;
	vol = Math.max(0, Math.min(1, vol));

	if (window.hasOwnProperty("AudioBuffer") && sound instanceof AudioBuffer) {
		var gainNode = audioContext.createGain();
		src = audioContext.createBufferSource();
		src.startedAt = audioContext.currentTime;
		src.loop = loop;

		var volume = mute ? 0 : vol;
		gainNode.gain.value = volume;

		src.buffer = sound;
		gainNode.connect(audioContext.destination);
		src.connect(gainNode);

		src.gainNode = gainNode;
	} else {
		if (sound && sound.audio) {
			if (sound.readyState) sound.audio.currentTime = 0;
			sound.audio.loop = loop || false;
			sound.audio.volume = mute ? 0 : vol;
		}
		src = sound;
	}

	if ($_sound[key]) $_sound[key].stop();
	$_sound[key] = src;
	src.originalKey = key;
	src.key = key === "lobby" || key === "original" || key === "lobbyseol" || key === "ending" || key === "museum" || key === "inthepool" || key === "enchanted" || key === "freedomdive" ? "lobby" : key;

	src.start();

	return src;
}
function stopAllSounds() {
	var i;

	for (i in $_sound) $_sound[i].stop();
}
function tryJoin(id) {
	if (!$data.rooms[id]) return;
	if ($data.rooms[id].password) {
		showPrompt(L['putPassword'], function (pw) {
			if (!pw) return;
			$data._pw = pw;
			send('enter', { id: id, password: pw });
		}, { password: true, maxLength: 20 });
		return;
	}
	$data._pw = undefined;
	send('enter', { id: id, password: undefined });
}
function clearChat() {
	$("#Chat").empty();
}
function forkChat() {
	var $cs = $("#Chat,#chat-log-board");
	var lh = $cs.children(".chat-item").last().get(0);

	if (lh) if (lh.tagName == "HR") return;
	$cs.append($("<hr>").addClass("chat-item"));
	scrollChat();
}
function badWords(text) {
	if ($data.opts && $data.opts.nf) return text;
	return text.replace(BAD, "♥♥");
}
function chatBalloon(text, id, flag) {
	$("#cb-" + id).remove();
	var $target = (flag & 2) ? $("#game-user-" + id) : $("#room-user-" + id);
	var $fallback = (flag & 2) ? $("#room-user-" + id) : $("#game-user-" + id);
	var offset;
	var img = (flag == 2) ? "chat-balloon-bot" : "chat-balloon-tip";
	var $obj = $("<div>").addClass("chat-balloon")
		.attr('id', "cb-" + id)
		.append($("<div>").addClass("jt-image " + img))
	[(flag == 2) ? 'prepend' : 'append']($("<h4>").text(text));
	var ot, ol;

	if (!$target.is(":visible") && $fallback.is(":visible")) $target = $fallback;
	offset = $target.offset();
	if (!offset) return;
	$stage.balloons.append($obj);
	if (flag == 1) ot = 0, ol = 220;
	else if (flag == 2) ot = 35 - $obj.height(), ol = -2;
	else if (flag == 3) ot = 5, ol = 210;
	else ot = 40, ol = 110;
	$obj.css({ top: offset.top + ot, left: offset.left + ol });
	addTimeout(function () {
		$obj.animate({ 'opacity': 0 }, 500, function () { $obj.remove(); });
	}, 2500);
}
function chat(profile, msg, from, timestamp) {
	var time = timestamp ? new Date(timestamp) : new Date();
	var equip = $data.users[profile.id] ? $data.users[profile.id].equip : {};
	var form = $data.users[profile.id] && $data.users[profile.id].game ? $data.users[profile.id].game.form : null;
	var chatPrefix = form == "S" ? "[관전]" : (form == "O" ? "[옵저버]" : "");
	var $bar, $msg, $item;
	var link;

	if (typeof msg !== 'string') {
		console.warn('Ignoring chat event with a non-string message.', { profile: profile, msg: msg });
		return;
	}
	if ($data._shut[profile.title || profile.name]) return;
	if (from) {
		if ($data.opts.dw) return;
		if ($data._wblock[from]) return;
	}
	msg = badWords(msg);
	msg = parseMarkdown(msg);
	playSound('k');
	stackChat();
	if (!mobile && $data.room) {
		$stage.box.chat.show();
		if ($data.room.gaming || $data.resulting) {
			$stage.box.chat.width(1000).height(140);
			$stage.chat.height(70);
		}
		$bar = ($data.room.gaming || $data.resulting) ? (2 + ($(".jjoriping").hasClass("cw") || $(".jjoriping").hasClass("pq") ? 1 : 0)) : 0;
		chatBalloon(msg, profile.id, $bar);
	}
	$stage.chat.append($item = $("<div>").addClass("chat-item")
		.append($bar = $("<div>").addClass("chat-head ellipse" + (chatPrefix ? " chat-observer" : "")).text(chatPrefix + (profile.title || profile.name)))
		.append($msg = $("<div>").addClass("chat-body").html(msg))
		.append($("<div>").addClass("chat-stamp").text(time.toLocaleTimeString()))
	);
	if (timestamp) $bar.prepend($("<i>").addClass("fa fa-video-camera"));
	$bar.on('click', function (e) {
		requestProfile(profile.id);
	});
	$stage.chatLog.append($item = $item.clone());
	$item.append($("<div>").addClass("expl").css('font-weight', "normal").html("#" + (profile.id || "").substr(0, 5)));

	if (link = msg.match(/https?:\/\/[\w\.\?\/&#%=-_\+]+/g)) {
		msg = $msg.html();
		link.forEach(function (item) {
			msg = msg.replace(escapeHtml(item), "<a href='#' class='chat-link' data-url='" + escapeHtml(item) + "' style='color: #2222FF;'>" + escapeHtml(item) + "</a>");
		});
		$msg.html(msg);
	}
	if (from) {
		if (from !== true) $data._recentFrom = from;
		$msg.html("<label style='color: #7777FF; font-weight: bold;'>&lt;" + L['whisper'] + "&gt;</label>" + $msg.html());
	}
	addonNickname($bar, { equip: equip });
	scrollChat();
}
function notice(msg, head) {
	var time = new Date();

	playSound('k');
	stackChat();
	$("#Chat,#chat-log-board").append($("<div>").addClass("chat-item chat-notice")
		.append($("<div>").addClass("chat-head").text(head || L['notice']))
		.append($("<div>").addClass("chat-body").html(msg))
		.append($("<div>").addClass("chat-stamp").text(time.toLocaleTimeString()))
	);
	scrollChat();
	if (head == "tail") console.warn(time.toLocaleString(), msg);
}
function scrollChat() {
	if ($data.opts && $data.opts.na) return;
	$stage.chat.scrollTop(999999999);
}
function stackChat() {
	var $v = $("#Chat .chat-item");
	var $w = $("#chat-log-board .chat-item");

	if ($v.length > 99) {
		$v.first().remove();
	}
	if ($w.length > 199) {
		$w.first().remove();
	}
}
function iGoods(key) {
	var obj;

	if (key.charAt() == "$") {
		obj = $data.shop[key.slice(0, 4)];
	} else {
		obj = $data.shop[key];
	}
	return {
		_id: key,
		group: obj.group,
		term: obj.term,
		name: iName(key),
		cost: obj.cost,
		image: iImage(key, obj),
		desc: iDesc(key),
		options: obj.options
	};
}
function iName(key) {
	if (key.charAt() == "$") return L[key.slice(0, 4)][0] + ' - ' + key.slice(4);
	else return L[key][0];
}
function iDesc(key) {
	if (key.charAt() == "$") return L[key.slice(0, 4)][1];
	else return L[key][1];
}
function iImage(key, sObj) {
	var obj;
	var gif;

	if (key) {
		if (key.charAt() == "$") {
			return iDynImage(key.slice(1, 4), key.slice(4));
		}
	} else if (typeof sObj == "string") sObj = { _id: "def", group: sObj, options: {} };
	obj = $data.shop[key] || sObj;
	gif = obj.options.hasOwnProperty('gif') ? ".gif" : ".png";
	if (obj.group.slice(0, 3) == "BDG") return "/img/kkutu/moremi/badge/" + obj._id + gif;
	return (obj.group.charAt(0) == 'M')
		? "/img/kkutu/moremi/" + obj.group.slice(1) + "/" + obj._id + gif
		: "/img/kkutu/shop/" + obj._id + ".png";
}
function iDynImage(group, data) {
	var canvas = document.createElement("canvas");
	var ctx = canvas.getContext('2d');
	var i;

	canvas.width = canvas.height = 50;
	ctx.font = "24px NBGothic";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	switch (group) {
		case 'WPC':
		case 'WPB':
		case 'WPA':
			i = ['WPC', 'WPB', 'WPA'].indexOf(group);
			ctx.beginPath();
			ctx.arc(25, 25, 25, 0, 2 * Math.PI);
			ctx.fillStyle = ["#DDDDDD", "#A6C5FF", "#FFEF31"][i];
			ctx.fill();
			ctx.fillStyle = ["#000000", "#4465C3", "#E69D12"][i];
			ctx.fillText(data, 25, 25);
			break;
		default:
	}
	return canvas.toDataURL();
}
function queueObtain(data) {
	if ($stage.dialog.obtain.is(':visible')) {
		$data._obtain.push(data);
	} else {
		drawObtain(data);
		showDialog($stage.dialog.obtain, true);
	}
}
function drawObtain(data) {
	playSound('success');
	$("#obtain-image").css('background-image', "url(" + iImage(data.key) + ")");
	$("#obtain-name").html(iName(data.key));
}
function escName(user) {
	return escapeHtml(String(getDisplayName(user) || ""));
}
function getDisplayName(user) {
	return user.nickname || user.profile.title || user.profile.name;
}
function getNickCode(id) {
	var h = 2166136261, i;

	id = String(id);
	for (i = 0; i < id.length; i++) {
		h ^= id.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return 10000 + (h >>> 0) % 90000;
}
function getNameTag(user) {
	if (!user || !user.id || user.guest || user.robot || user.fixed) return "";
	return "#" + getNickCode(user.id);
}
function getCallName(user) {
	return getDisplayName(user).replace(/\s/g, "") + getNameTag(user);
}
function addNameTag($target, user) {
	var tag = getNameTag(user);

	if (tag) $target.append($("<label>").addClass("name-tag").text(tag));
	return $target;
}
function updateFixNick() {
	var my = $data.users[$data.id];
	var $check = $("#dress-fix-nick");

	if (!my || !$check.length) return;
	$check.prop('checked', !!my.fixed).prop('disabled', !!my.fixed || !!$data.guest);
	$("#dress-fix-nick-text").text(L['fixNick']);
}
function renderMoremi(target, equip) {
	var $obj = $(target).empty();
	var LR = { 'Mlhand': "Mhand", 'Mrhand': "Mhand" };
	var i, key;

	if (!equip) equip = {};
	for (i in MOREMI_PART) {
		key = 'M' + MOREMI_PART[i];

		$obj.append($("<img>")
			.addClass("moremies moremi-" + key.slice(1))
			.attr('src', iImage(equip[key], LR[key] || key))
			.css({ 'width': "100%", 'height': "100%" })
		);
	}
	if (key = equip['BDG']) {
		$obj.append($("<img>")
			.addClass("moremies moremi-badge")
			.attr('src', iImage(key))
			.css({ 'width': "100%", 'height': "100%" })
		);
	}
	$obj.children(".moremi-back").after($("<img>").addClass("moremies moremi-body")
		.attr('src', equip.robot ? "/img/kkutu/moremi/robot.png" : ($data.shop[equip.Mskin] ? iImage(equip.Mskin) : "/img/kkutu/moremi/body.png"))
		.css({ 'width': "100%", 'height': "100%" })
	);
	$obj.children(".moremi-rhand").css('transform', "scaleX(-1)");
}
function commify(val) {
	var tester = /(^[+-]?\d+)(\d{3})/;

	if (val === null) return "?";

	val = val.toString();
	while (tester.test(val)) val = val.replace(tester, "$1,$2");

	return val;
}
function setLocation(place) {
	if (place) location.hash = "#" + place;
	else location.hash = "";
}
function fail(code) {
	return showAlert(L['error_' + code]);
}
function yell(msg) {
	$stage.yell.show().css('opacity', 1).text(msg);
	addTimeout(function () {
		$stage.yell.animate({ 'opacity': 0 }, 3000);
		addTimeout(function () {
			$stage.yell.hide();
		}, 3000);
	}, 1000);
}
function saveLocalSettings() {
	var opt = {
		mb: $("#mute-bgm").is(':checked'),
		me: $("#mute-effect").is(':checked'),
		mi: $("#mute-ingame").is(':checked'),
		bv: $("#bgm-volume").val(),
		ev: $("#effect-volume").val(),
		iv: $("#ingame-volume").val(),
		dv: $("#deny-vibrate").is(':checked'),
		di: $("#deny-invite").is(':checked'),
		dw: $("#deny-whisper").is(':checked'),
		df: $("#deny-friend").is(':checked'),
		ar: $("#auto-ready").is(':checked'),
		su: $("#sort-user").is(':checked') || $("#user-sort-level").is(':checked'),
		usn: !($("#sort-user").is(':checked') || $("#user-sort-level").is(':checked')) && $("#user-sort-nickname").is(':checked'),
		ow: $("#only-waiting").is(':checked'),
		ou: $("#only-unlock").is(':checked'),
		bs: $("#bgm-select").val(),
		ff: $("#font-select").val(),
		nf: $("#no-filter").is(':checked'),
		dt: $("#deny-tip").is(':checked'),
		na: $("#chat-auto-scroll").is(':not(:checked)')
	};
	applyOptions(opt);
	localStorage.setItem('kkutu_settings', JSON.stringify(opt));
}
function resetLocalSettings() {
	var opt = {
		mb: false,
		me: false,
		mi: false,
		bv: 0.5,
		ev: 0.5,
		iv: 0.5,
		dv: false,
		di: false,
		dw: false,
		df: false,
		ar: false,
		su: false,
		usn: false,
		ow: false,
		ou: false,
		bs: "lobby",
		ff: "original",
		nf: false,
		dt: false,
		na: false
	};
	applyOptions(opt);
	$("#bgm-volume, #effect-volume, #ingame-volume").prop('disabled', false).css('opacity', '1');
	localStorage.setItem('kkutu_settings', JSON.stringify(opt));
}
function loadLocalSettings() {
	var saved = localStorage.getItem('kkutu_settings');
	var opt = null;

	if (saved) {
		try {
			opt = JSON.parse(saved);
		} catch (e) {
			console.error("설정 로드 실패, 기본값으로 초기화합니다:", e);
		}
	}
	if (!opt) {
		opt = {
			mb: false,
			me: false,
			mi: false,
			bv: 0.5,
			ev: 0.5,
			dv: false,
			di: false,
			dw: false,
			df: false,
			ar: false,
			su: false,
			usn: false,
			ow: false,
			ou: false,
			bs: "lobby",
			ff: "original",
			nf: false,
			na: false
		};
	}
	applyOptions(opt);
	console.log("설정을 불러왔습니다.");
}
$(document).ready(function () {
	loadLocalSettings();
	$("#mute-bgm, #mute-effect, #mute-ingame, #deny-vibrate, #deny-invite, #deny-whisper, #deny-friend, #auto-ready, #sort-user, #only-waiting, #only-unlock, #bgm-select, #font-select, #no-filter, #deny-tip").on('change', function () {
		saveLocalSettings();
	});
	$("#chat-auto-scroll").on('change', function () {
		saveLocalSettings();
		scrollChat();
	});

	var volumeData = {
		bgm: 0.5,
		effect: 0.5,
		ingame: 0.5
	};

	$("#mute-bgm").on('change', function () {
		if ($(this).is(':checked')) {
			volumeData.bgm = parseFloat($("#bgm-volume").val());
			$("#bgm-volume").val(0).prop('disabled', true).css('opacity', '1');
		} else {
			$("#bgm-volume").val(volumeData.bgm).prop('disabled', false).css('opacity', '1');
		}
		saveLocalSettings();
	});

	$("#mute-effect").on('change', function () {
		if ($(this).is(':checked')) {
			volumeData.effect = parseFloat($("#effect-volume").val());
			$("#effect-volume").val(0).prop('disabled', true).css('opacity', '1');
		} else {
			$("#effect-volume").val(volumeData.effect).prop('disabled', false).css('opacity', '1');
		}
		saveLocalSettings();
	});

	$("#mute-ingame").on('change', function () {
		if ($(this).is(':checked')) {
			volumeData.ingame = parseFloat($("#ingame-volume").val());
			$("#ingame-volume").val(0).prop('disabled', true).css('opacity', '1');
		} else {
			$("#ingame-volume").val(volumeData.ingame).prop('disabled', false).css('opacity', '1');
		}
		saveLocalSettings();
	});

	$("#bgm-volume, #effect-volume, #ingame-volume").on('input change', function () {
		saveLocalSettings();
	});
});
function requestReport() {
	var target = $data.users[$data._profiled] || $data.usersR[$data._profiled];

	if ($data.guest) return fail(458);
	if (!target) return notice(L['notReport']);
	$data._reportTarget = target.id;
	$("#ReportDiag .dialog-title").text(L['reportTitle'].replace("{V1}", getDisplayName(target)));
	$("#report-reason").val("");
	$("#report-detail").val("");
	$stage.dialog.reportOK.prop('disabled', false);
	showDialog($stage.dialog.report);
}
function submitReport() {
	var reason = $("#report-reason").val();
	var detail = $.trim($("#report-detail").val());

	if (!reason) return showAlert(L['reportNeedReason']);
	if (!detail) return showAlert(L['reportNeedDetail']);
	$stage.dialog.reportOK.prop('disabled', true);
	send('report', { target: $data._reportTarget, reason: reason, detail: detail }, true);
}

function showBlacklist() {
	var $items = $stage.dialog.blacklistItems.empty();
	var count = 0;

	for (var name in $data._shut) {
		if ($data._shut.hasOwnProperty(name)) {
			count++;
			var userInfo = $data.users[name];
			var displayId = userInfo && userInfo.id ? userInfo.id : '';
			var displayName = userInfo && userInfo.profile ? (userInfo.profile.title || userInfo.profile.name) : name;
			if (displayId) {
				displayName += ' (' + displayId + ')';
			}

			var $menu = $("<div>").addClass("blacklist-menu")
				.append($("<i>").addClass("fa fa-remove").on('click', function () {
					var $item = $(this).closest(".blacklist-item");
					var targetName = $item.find(".blacklist-name").text();
					var name = $item.data('name');

					showConfirm(targetName + L['blacklistRemoveConfirm'], function () {
						delete $data._shut[name];
						localStorage.setItem('_shut', JSON.stringify($data._shut));
						notice(name + L['userNShut']);
						showBlacklist();
					});
				}));

			$items.append(
				$("<div>").addClass("blacklist-item").data('name', name)
					.append($("<div>").addClass("blacklist-name ellipse").text(displayName))
					.append($menu)
			);
		}
	}

	if (!count) $items.append($("<div>").addClass("comm-empty").html(L['blacklistEmpty']));
	$("#comm-count-blacklist").html("(" + count + ")");
}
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

delete window.WebSocket;
delete window.setInterval;
})();