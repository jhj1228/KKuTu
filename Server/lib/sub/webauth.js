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

const crypto = require("crypto");
const GLOBAL = require("./global.json");

const HEADER = "x-kkutu-web-auth";
const TOKEN = crypto.createHmac("sha256", String(GLOBAL.PG_PASSWORD) + "\u0000" + String(GLOBAL.PASS))
	.update("kkutu-web-server")
	.digest("hex");

exports.HEADER = HEADER;
exports.headers = function () {
	const R = {};

	R[HEADER] = TOKEN;
	return R;
};
exports.verify = function (headers) {
	const got = Buffer.from(String((headers || {})[HEADER] || ""));
	const want = Buffer.from(TOKEN);

	return got.length === want.length && crypto.timingSafeEqual(got, want);
};
