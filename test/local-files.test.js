import { describe, expect, it } from "vitest";
import {
	appendLocalTracks,
	parseFileName,
	toLocalTracks,
} from "../js/local-files.js";

describe("parseFileName", () => {
	it("removes the extension", () => {
		expect(parseFileName("Fading Colors.mp3").title).toBe("Fading Colors");
	});

	it("only removes the last extension", () => {
		expect(parseFileName("live.at.home.flac").title).toBe("live.at.home");
	});

	it("turns underscores into spaces", () => {
		expect(parseFileName("my__new_song.wav").title).toBe("my new song");
	});

	it("keeps the original name if nothing is left", () => {
		expect(parseFileName(".mp3").title).toBe(".mp3");
	});

	it("splits artist and title separated by a dash", () => {
		expect(parseFileName("LISA - NEW WOMAN feat. Rosalia.mp3")).toEqual({
			title: "NEW WOMAN feat. Rosalia",
			artist: "LISA",
		});
	});

	it("only splits on the first dash", () => {
		expect(parseFileName("Daft Punk - One More Time - Live.mp3")).toEqual({
			title: "One More Time - Live",
			artist: "Daft Punk",
		});
	});

	it("uses a generic artist when there is no dash", () => {
		expect(parseFileName("Lo-fi beat.mp3")).toEqual({
			title: "Lo-fi beat",
			artist: "Local file",
		});
	});
});

describe("toLocalTracks", () => {
	it("builds tracks from the picked files", () => {
		const files = [{ url: "blob:abc", fileName: "intro_theme.mp3" }];
		expect(toLocalTracks(files)).toEqual([
			{
				src: "blob:abc",
				key: "blob:abc",
				title: "intro theme",
				artist: "Local file",
			},
		]);
	});

	it("keeps the key that identifies the file", () => {
		const files = [
			{ url: "blob:abc", fileName: "a.mp3", key: "a.mp3:100:1700000000" },
		];
		expect(toLocalTracks(files)[0].key).toBe("a.mp3:100:1700000000");
	});

	it("returns an empty list when nothing was picked", () => {
		expect(toLocalTracks([])).toEqual([]);
	});
});

describe("appendLocalTracks", () => {
	const first = { key: "kumafy-media://file/1", title: "Uno", artist: "A" };
	const second = { key: "kumafy-media://file/2", title: "Dos", artist: "B" };

	it("keeps the tracks opened before and adds the new ones at the end", () => {
		expect(appendLocalTracks([first], [second])).toEqual([first, second]);
	});

	it("does not modify the current list", () => {
		const current = [first];
		appendLocalTracks(current, [second]);
		expect(current).toEqual([first]);
	});
});

describe("appendLocalTracks with repeated songs", () => {
	const song = { key: "kumafy-media://file/1", title: "Uno", artist: "A" };
	const other = { key: "kumafy-media://file/2", title: "Dos", artist: "B" };

	it("does not add a song that is already in the list", () => {
		expect(appendLocalTracks([song], [{ ...song }])).toEqual([song]);
	});

	it("adds only the new songs when some are repeated", () => {
		expect(appendLocalTracks([song], [{ ...song }, other])).toEqual([
			song,
			other,
		]);
	});
});
