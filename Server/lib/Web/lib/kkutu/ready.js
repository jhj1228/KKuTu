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
			mailbox: $("#MailboxBtn"),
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
			blacklistItems: $("#blacklist-items"),
			mailboxItems: $("#mailbox-items"),
			mailboxClaimAll: $("#mailbox-claim-all"),
			mailboxDetail: $("#MailboxDetailDiag"),
			mailboxDetailTitle: $("#mailbox-detail-title"),
			mailboxDetailContent: $("#mailbox-detail-content"),
			mailboxDetailReward: $("#mailbox-detail-reward"),
			mailboxClaim: $("#mailbox-claim"),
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
		openCommunity('friends');
	});
	$stage.menu.blacklist.on('click', function (e) {
		openCommunity('blacklist');
	});
	$stage.menu.mailbox.on('click', function (e) {
		openCommunity('mailbox');
	});
	$("#CommunityDiag .comm-tab").on('click', function (e) {
		selectCommTab($(e.currentTarget).attr('data-tab'));
	});
	function openCommunity(tab) {
		var $d = $stage.dialog.community;

		if ($d.is(':visible') && $data._commTab == tab) return $d.hide();
		if (!selectCommTab(tab)) return;
		showDialog($d, true);
	}
	function selectCommTab(tab) {
		if ($data.guest && tab != 'blacklist') {
			fail(tab == 'mailbox' ? 467 : 451);
			return false;
		}
		$data._commTab = tab;
		$("#CommunityDiag .comm-tab").removeClass('selected').filter("[data-tab='" + tab + "']").addClass('selected');
		$("#CommunityDiag .comm-panel").removeClass('selected').filter("#comm-panel-" + tab).addClass('selected');
		if (tab == 'blacklist') {
			showBlacklist();
		} else if (tab == 'mailbox') {
			$stage.dialog.mailboxClaimAll.prop('disabled', true);
			loadMailbox();
		}
		return true;
	}
	$stage.dialog.mailboxClaimAll.on('click', function (e) {
		claimMailboxItems($data._mailboxItems.map(function (item) { return item.id; }), true);
	});
	$stage.dialog.mailboxClaim.on('click', function (e) {
		if (!$data._mailboxItem) return;
		claimMailboxItems([$data._mailboxItem.id], true);
	});
	function claimMailboxItems(ids, playSuccessSound) {
		var index = 0;

		if (!ids.length) return;
		$stage.dialog.mailboxClaimAll.prop('disabled', true);
		$stage.dialog.mailboxClaim.prop('disabled', true);
		function claimNext() {
			if (index >= ids.length) {
				$stage.dialog.mailboxDetail.hide();
				if (playSuccessSound) playSound('success');
				send('refresh');
				showAlert(L['mailboxClaimed']);
				return loadMailbox();
			}
			$.post('/mailbox/claim', { id: ids[index++] }, function (res) {
				if (res.error) {
					if (res.error === 430) return claimNext();
					fail(res.error);
					return loadMailbox();
				}
				$data.users[$data.id].money = res.money;
				$data.users[$data.id].box = res.box;
				updateMe();
				claimNext();
			});
		}
		claimNext();
	}
	function loadMailbox() {
		$.get('/mailbox', function (res) {
			if (res.error) return fail(res.error);

			$stage.dialog.mailboxItems.empty();
			$data._mailboxItems = res.items;
			if (res.items.length) {
				res.items.forEach(appendMailboxItem);
				$stage.dialog.mailboxClaimAll.prop('disabled', false);
			} else {
				$stage.dialog.mailboxItems.append($('<div>').addClass('comm-empty').text(L['mailboxEmpty']));
				$stage.dialog.mailboxClaimAll.prop('disabled', true);
			}
		});
	}
	function appendMailboxItem(item) {
		var detail = getMailboxItemDetail(item);
		var $item = $('<div>').addClass('mailbox-item')
			.append($('<div>').addClass('mailbox-item-title').text(detail.title))
			.append($('<div>').addClass('mailbox-item-summary').text(detail.summary));

		$item.on('click', function (e) {
			$data._mailboxItem = item;
			$stage.dialog.mailboxDetailTitle.text(detail.title);
			$stage.dialog.mailboxDetailContent.text(detail.content);
			$stage.dialog.mailboxDetailReward.text(detail.summary);
			$stage.dialog.mailboxClaim.prop('disabled', false);
			showDialog($stage.dialog.mailboxDetail);
		});
		$stage.dialog.mailboxItems.append($item);
	}
	function getMailboxItemDetail(item) {
		var summary = item.money ? item.money + L['ping'] : L['mailboxDictionaryPage'] + ' ' + item.dictPage + L['mailboxItemUnit'];

		switch (item.type) {
			case 'okg':
				return { title: L['mailboxOkgReward'], summary: summary, content: L['mailboxOkgContent'] };
			case 'level':
				return { title: L['mailboxLevelReward'], summary: summary, content: L['LEVEL'] + ' ' + item.level + L['mailboxLevelContent'] };
			case 'play':
				return { title: L['mailboxPlayReward'], summary: summary, content: L['mailboxPlayContent'] };
			default:
				return { title: L['attendanceReward'], summary: summary, content: L['mailboxAttendanceContent'] };
		}
	}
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
		if (rule.rule == "Typing") $("#room-round").val(3);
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