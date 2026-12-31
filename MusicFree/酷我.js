"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = require("axios");
const he = require("he");
const pageSize = 30;

const QUALITY_MAP = {
    '128k': 'standard',
    '320k': 'exhigh',
    'flac': 'lossless'
};

const PLUGIN_QUALITY_MAP = {
    'low': '128k',
    'standard': '320k',
    'high': 'flac',
    'super': 'flac'
};

const API_PATHS = {
    kw: '/kw.php'
};

function artworkShort2Long(albumpicShort) {
  var _a;
  const firstSlashOfAlbum =
    (_a =
      albumpicShort === null || albumpicShort === void 0
        ? void 0
        : albumpicShort.indexOf("/")) !== null && _a !== void 0
      ? _a
      : -1;
  return firstSlashOfAlbum !== -1
    ? `https://img4.kuwo.cn/star/albumcover/1080${albumpicShort.slice(
        firstSlashOfAlbum
      )}`
    : undefined;
}

function formatMusicItem(_) {
  return {
    id: _.MUSICRID.replace("MUSIC_", ""),
    artwork: artworkShort2Long(_.web_albumpic_short),
    title: he.decode(_.NAME || ""),
    artist: he.decode(_.ARTIST || ""),
    album: he.decode(_.ALBUM || ""),
    albumId: _.ALBUMID,
    artistId: _.ARTISTID,
    formats: _.FORMATS,
  };
}

function formatAlbumItem(_) {
  var _a;
  return {
    id: _.albumid,
    artist: he.decode(_.artist || ""),
    title: he.decode(_.name || ""),
    artwork:
      (_a = _.img) !== null && _a !== void 0 ? _a : artworkShort2Long(_.pic),
    description: he.decode(_.info || ""),
    date: _.pub,
    artistId: _.artistid,
  };
}

function formatArtistItem(_) {
  return {
    id: _.ARTISTID,
    avatar: _.hts_PICPATH,
    name: he.decode(_.ARTIST || ""),
    artistId: _.ARTISTID,
    description: he.decode(_.desc || ""),
    worksNum: _.SONGNUM,
  };
}

function formatMusicSheet(_) {
  return {
    id: _.playlistid,
    title: he.decode(_.name || ""),
    artist: he.decode(_.nickname || ""),
    artwork: _.pic,
    playCount: _.playcnt,
    description: he.decode(_.intro || ""),
    worksNum: _.songnum,
  };
}

async function searchMusic(query, page) {
  const res = (
    await (0, axios_1.default)({
      method: "get",
      url: `http://search.kuwo.cn/r.s`,
      params: {
        client: "kt",
        all: query,
        pn: page - 1,
        rn: pageSize,
        uid: 2574109560,
        ver: "kwplayer_ar_8.5.4.2",
        vipver: 1,
        ft: "music",
        cluster: 0,
        strategy: 2012,
        encoding: "utf8",
        rformat: "json",
        vermerge: 1,
        mobi: 1,
      },
    })
  ).data;
  const songs = res.abslist.map(formatMusicItem);
  return {
    isEnd: (+res.PN + 1) * +res.RN >= +res.TOTAL,
    data: songs,
  };
}

async function searchAlbum(query, page) {
  const res = (
    await (0, axios_1.default)({
      method: "get",
      url: `http://search.kuwo.cn/r.s`,
      params: {
        all: query,
        ft: "album",
        itemset: "web_2013",
        client: "kt",
        pn: page - 1,
        rn: pageSize,
        rformat: "json",
        encoding: "utf8",
        pcjson: 1,
      },
    })
  ).data;
  const albums = res.albumlist.map(formatAlbumItem);
  return {
    isEnd: (+res.PN + 1) * +res.RN >= +res.TOTAL,
    data: albums,
  };
}

async function searchArtist(query, page) {
  const res = (
    await (0, axios_1.default)({
      method: "get",
      url: `http://search.kuwo.cn/r.s`,
      params: {
        all: query,
        ft: "artist",
        itemset: "web_2013",
        client: "kt",
        pn: page - 1,
        rn: pageSize,
        rformat: "json",
        encoding: "utf8",
        pcjson: 1,
      },
    })
  ).data;
  const artists = res.abslist.map(formatArtistItem);
  return {
    isEnd: (+res.PN + 1) * +res.RN >= +res.TOTAL,
    data: artists,
  };
}

async function searchMusicSheet(query, page) {
  const res = (
    await (0, axios_1.default)({
      method: "get",
      url: `http://search.kuwo.cn/r.s`,
      params: {
        all: query,
        ft: "playlist",
        itemset: "web_2013",
        client: "kt",
        pn: page - 1,
        rn: pageSize,
        rformat: "json",
        encoding: "utf8",
        pcjson: 1,
      },
    })
  ).data;
  const musicSheets = res.abslist.map(formatMusicSheet);
  return {
    isEnd: (+res.PN + 1) * +res.RN >= +res.TOTAL,
    data: musicSheets,
  };
}

async function getArtistMusicWorks(artistItem, page) {
  const res = (
    await (0, axios_1.default)({
      method: "get",
      url: `http://search.kuwo.cn/r.s`,
      params: {
        pn: page - 1,
        rn: pageSize,
        artistid: artistItem.id,
        stype: "artist2music",
        sortby: 0,
        alflac: 1,
        show_copyright_off: 1,
        pcmp4: 1,
        encoding: "utf8",
        plat: "pc",
        thost: "search.kuwo.cn",
        vipver: "MUSIC_9.1.1.2_BCS2",
        devid: "38668888",
        newver: 1,
        pcjson: 1,
      },
    })
  ).data;
  const songs = res.musiclist.map((_) => {
    return {
      id: _.musicrid,
      artwork: artworkShort2Long(_.web_albumpic_short),
      title: he.decode(_.name || ""),
      artist: he.decode(_.artist || ""),
      album: he.decode(_.album || ""),
      albumId: _.albumid,
      artistId: _.artistid,
      formats: _.formats,
    };
  });
  return {
    isEnd: (+res.pn + 1) * pageSize >= +res.total,
    data: songs,
  };
}

async function getArtistAlbumWorks(artistItem, page) {
  const res = (
    await (0, axios_1.default)({
      method: "get",
      url: `http://search.kuwo.cn/r.s`,
      params: {
        pn: page - 1,
        rn: pageSize,
        artistid: artistItem.id,
        stype: "albumlist",
        sortby: 1,
        alflac: 1,
        show_copyright_off: 1,
        pcmp4: 1,
        encoding: "utf8",
        plat: "pc",
        thost: "search.kuwo.cn",
        vipver: "MUSIC_9.1.1.2_BCS2",
        devid: "38668888",
        newver: 1,
        pcjson: 1,
      },
    })
  ).data;
  const albums = res.albumlist.map(formatAlbumItem);
  return {
    isEnd: (+res.pn + 1) * pageSize >= +res.total,
    data: albums,
  };
}

async function getArtistWorks(artistItem, page, type) {
  if (type === "music") {
    return getArtistMusicWorks(artistItem, page);
  } else if (type === "album") {
    return getArtistAlbumWorks(artistItem, page);
  }
}

// 酷我官方取词接口（songinfoandlrc）存在随机风控：同一个 musicId 时而返回 200 + lrclist，
// 时而返回 status:301 音乐查询失败。故失败时按「歌名 + 歌手」到网易云曲库兜底取词。
const LYRIC_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36";

async function getLyricFromKuwo(musicItem) {
  try {
    const res = (
      await axios_1.default.get("http://m.kuwo.cn/newh5/singles/songinfoandlrc", {
        params: {
          musicId: musicItem.id,
          httpStatus: 1,
        },
      })
    ).data;
    const list = res?.data?.lrclist;
    if (!Array.isArray(list) || list.length === 0) return null;
    const lrc = list
      .filter((_) => _ && _.lineLyric)
      .map((_) => `[${_.time}]${_.lineLyric}`)
      .join("\n");
    return lrc.trim().length > 20 ? { rawLrc: lrc } : null;
  } catch (e) {
    return null;
  }
}

function simplifySongTitle(s) {
  return String(s || "")
    .replace(/[（(【\[《].*?[）)】\]》]/g, "")
    .replace(/[-－—_~～].*$/, "")
    .replace(/[\s.·、,，]/g, "")
    .toLowerCase();
}

async function getLyricFromNetease(musicItem) {
  const title = String(musicItem.title || "").trim();
  if (!title) return null;
  const artist = String(musicItem.artist || "")
    .split(/[\/&、,;]/)[0]
    .trim();
  const keyword = artist ? `${title} ${artist}` : title;
  const searchRes = await axios_1.default.get(
    "https://music.163.com/api/search/get",
    {
      params: { s: keyword, type: 1, limit: 10, offset: 0 },
      headers: { "user-agent": LYRIC_UA, referer: "https://music.163.com/" },
      timeout: 15000,
    },
  );
  const songs = searchRes?.data?.result?.songs || [];
  const target = simplifySongTitle(title);
  const normSinger = (s) => String(s || "").replace(/[\s.·、,，/&]/g, "");
  const artistNorm = normSinger(artist);
  // 网易云曲库里翻唱/纯音乐改编极多，且词往往是改编者自填，故先把标题带这类标记的条目剔掉
  const REJECT_TITLE = /(翻唱|cover|纯音乐|钢琴|伴奏|remix|女声|男声|童声|版|demo|instrumental)/i;
  const candidates = [];
  for (const song of songs) {
    if (!song || !song.id) continue;
    const rawName = String(song.name || "");
    if (REJECT_TITLE.test(rawName)) continue;
    const name = simplifySongTitle(rawName);
    // 标题必须就是这首（或这首的衍生名），否则歌手对上也只是同名/掺了别的歌
    if (name !== target && name.indexOf(target) !== 0) continue;
    const singers = (song.artists || song.ar || []).map((a) =>
      normSinger(a && a.name),
    );
    // 歌手必须完全一致（只允许空格/标点差异），对不上宁可不出词也不给错词
    if (artistNorm && singers.indexOf(artistNorm) < 0) continue;
    let score = 0;
    if (artistNorm) score += 2;
    if (name === target) score += 3;
    else score += 1;
    candidates.push({ id: song.id, score });
  }
  candidates.sort((a, b) => b.score - a.score);
  for (const c of candidates.slice(0, 3)) {
    try {
      const lrcRes = await axios_1.default.get(
        "https://music.163.com/api/song/lyric",
        {
          params: { id: c.id, lv: 1, kv: 0, tv: 0 },
          headers: { "user-agent": LYRIC_UA, referer: "https://music.163.com/" },
          timeout: 15000,
        },
      );
      const lrc = lrcRes?.data?.lrc?.lyric;
      if (lrc && lrc.trim().length > 30 && lrc.indexOf("[") >= 0) {
        return { rawLrc: lrc };
      }
    } catch (e) {
      // 单条取词失败继续试下一条
    }
  }
  return null;
}

async function getLyric(musicItem) {
  const own = await getLyricFromKuwo(musicItem);
  if (own) return own;
  try {
    return await getLyricFromNetease(musicItem);
  } catch (e) {
    return null;
  }
}

async function getAlbumInfo(albumItem) {
  const res = (
    await (0, axios_1.default)({
      method: "get",
      url: `http://search.kuwo.cn/r.s`,
      params: {
        pn: 0,
        rn: 100,
        albumid: albumItem.id,
        stype: "albuminfo",
        sortby: 0,
        alflac: 1,
        show_copyright_off: 1,
        pcmp4: 1,
        encoding: "utf8",
        plat: "pc",
        thost: "search.kuwo.cn",
        vipver: "MUSIC_9.1.1.2_BCS2",
        devid: "38668888",
        newver: 1,
        pcjson: 1,
      },
    })
  ).data;
  const songs = res.musiclist.map((_) => {
    var _a;
    return {
      id: _.id,
      artwork:
        (_a = albumItem.artwork) !== null && _a !== void 0 ? _a : res.img,
      title: he.decode(_.name || ""),
      artist: he.decode(_.artist || ""),
      album: he.decode(_.album || ""),
      albumId: albumItem.id,
      artistId: _.artistid,
      formats: _.formats,
    };
  });
  return {
    musicList: songs,
  };
}

async function getTopLists() {
  const result = (
    await axios_1.default.get("http://wapi.kuwo.cn/api/pc/bang/list")
  ).data.child;
  return result.map((e) => ({
    title: e.disname,
    data: e.child.map((_) => {
      var _a, _b;
      return {
        id: _.sourceid,
        coverImg:
          (_b = (_a = _.pic5) !== null && _a !== void 0 ? _a : _.pic2) !==
            null && _b !== void 0
            ? _b
            : _.pic,
        title: _.name,
        description: _.intro,
      };
    }),
  }));
}

async function getTopListDetail(topListItem) {
  const res = await axios_1.default.get(`http://kbangserver.kuwo.cn/ksong.s`, {
    params: {
      from: "pc",
      fmt: "json",
      pn: 0,
      rn: 80,
      type: "bang",
      data: "content",
      id: topListItem.id,
      show_copyright_off: 0,
      pcmp4: 1,
      isbang: 1,
      userid: 0,
      httpStatus: 1,
    },
  });
  return Object.assign(Object.assign({}, topListItem), {
    musicList: res.data.musiclist.map((_) => {
      return {
        id: _.id,
        title: he.decode(_.name || ""),
        artist: he.decode(_.artist || ""),
        album: he.decode(_.album || ""),
        albumId: _.albumid,
        artistId: _.artistid,
        formats: _.formats,
      };
    }),
  });
}

async function getMusicSheetResponseById(id, page, pagesize = 50) {
  return (
    await axios_1.default.get(`http://nplserver.kuwo.cn/pl.svc`, {
      params: {
        op: "getlistinfo",
        pid: id,
        pn: page - 1,
        rn: pagesize,
        encode: "utf8",
        keyset: "pl2012",
        vipver: "MUSIC_9.1.1.2_BCS2",
        newver: 1,
      },
    })
  ).data;
}

async function importMusicSheet(urlLike) {
  var _a, _b;
  let id;
  if (!id) {
    id =
      (_a = urlLike.match(
        /https?:\/\/www\/kuwo\.cn\/playlist_detail\/(\d+)/
      )) === null || _a === void 0
        ? void 0
        : _a[1];
  }
  if (!id) {
    id =
      (_b = urlLike.match(/https?:\/\/m\.kuwo\.cn\/h5app\/playlist\/(\d+)/)) ===
        null || _b === void 0
        ? void 0
        : _b[1];
  }
  if (!id) {
    id = urlLike.match(/^\s*(\d+)\s*$/);
  }
  if (!id) {
    return;
  }
  let page = 1;
  let totalPage = 30;
  let musicList = [];
  while (page < totalPage) {
    try {
      const data = await getMusicSheetResponseById(id, page, 80);
      totalPage = Math.ceil(data.total / 80);
      if (isNaN(totalPage)) {
        totalPage = 1;
      }
      musicList = musicList.concat(
        data.musicList.map((_) => ({
          id: _.id,
          title: he.decode(_.name || ""),
          artist: he.decode(_.artist || ""),
          album: he.decode(_.album || ""),
          albumId: _.albumid,
          artistId: _.artistid,
          formats: _.formats,
        }))
      );
    } catch (_c) {}
    await new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 200 + Math.random() * 100);
    });
    ++page;
  }
  return musicList;
}

async function getRecommendSheetTags() {
  const res = (
    await axios_1.default.get(
      `http://wapi.kuwo.cn/api/pc/classify/playlist/getTagList?cmd=rcm_keyword_playlist&user=0&prod=kwplayer_pc_9.0.5.0&vipver=9.0.5.0&source=kwplayer_pc_9.0.5.0&loginUid=0&loginSid=0&appUid=76039576`
    )
  ).data.data;
  const data = res
    .map((group) => ({
      title: group.name,
      data: group.data.map((_) => ({
        id: _.id,
        digest: _.digest,
        title: _.name,
      })),
    }))
    .filter((item) => item.data.length);
  const pinned = [
    {
      id: "1848",
      title: "翻唱",
      digest: "10000",
    },
    {
      id: "621",
      title: "网络",
      digest: "10000",
    },
    {
      title: "伤感",
      digest: "10000",
      id: "146",
    },
    {
      title: "欧美",
      digest: "10000",
      id: "35",
    },
  ];
  return {
    data,
    pinned,
  };
}

async function getRecommendSheetsByTag(tag, page) {
  const pageSize = 20;
  let res;
  if (tag.id) {
    if (tag.digest === "10000") {
      res = (
        await axios_1.default.get(
          `http://wapi.kuwo.cn/api/pc/classify/playlist/getTagPlayList?loginUid=0&loginSid=0&appUid=76039576&pn=${
            page - 1
          }&id=${tag.id}&rn=${pageSize}`
        )
      ).data.data;
    } else {
      let digest43Result = (
        await axios_1.default.get(
          `http://mobileinterfaces.kuwo.cn/er.s?type=get_pc_qz_data&f=web&id=${tag.id}&prod=pc`
        )
      ).data;
      res = {
        total: 0,
        data: digest43Result.reduce((prev, curr) => [...prev, ...curr.list]),
      };
    }
  } else {
    res = (
      await axios_1.default.get(
        `https://wapi.kuwo.cn/api/pc/classify/playlist/getRcmPlayList?loginUid=0&loginSid=0&appUid=76039576&&pn=${
          page - 1
        }&rn=${pageSize}&order=hot`
      )
    ).data.data;
  }
  const isEnd = page * pageSize >= res.total;
  return {
    isEnd,
    data: res.data.map((_) => ({
      title: _.name,
      artist: _.uname,
      id: _.id,
      artwork: _.img,
      playCount: _.listencnt,
      createUserId: _.uid,
    })),
  };
}

async function getMusicSheetInfo(sheet, page) {
  const res = await getMusicSheetResponseById(sheet.id, page, pageSize);
  return {
    isEnd: page * pageSize >= res.total,
    musicList: res.musiclist.map((_) => ({
      id: _.id,
      title: he.decode(_.name || ""),
      artist: he.decode(_.artist || ""),
      album: he.decode(_.album || ""),
      albumId: _.albumid,
      artistId: _.artistid,
      formats: _.formats,
    })),
  };
}

async function getMediaSource(musicItem, quality) {
  const userQuality = PLUGIN_QUALITY_MAP[quality] || '128k';
  const apiLevel = QUALITY_MAP[userQuality];
  if (!apiLevel) throw new Error(`不支持的音质: ${quality}`);
  const songId = musicItem.id;
  if (!songId) throw new Error('找不到歌曲ID');
  const url = `https://music.nxinxz.com${API_PATHS.kw}?id=${encodeURIComponent(songId)}&level=${encodeURIComponent(apiLevel)}&type=mp3`;
  return { url };
}

async function getMusicInfo(musicItem) {
  // 酷我 songinfo 接口会间歇性返回 status:301（data 为 null），失败时返回空对象，避免宿主取歌曲详情时抛错
  try {
    const res = (
      await axios_1.default.get("http://m.kuwo.cn/newh5/singles/songinfoandlrc", {
        params: {
          musicId: musicItem.id,
          httpStatus: 1,
        },
      })
    ).data;
    const originalUrl = res?.data?.songinfo?.pic;
    if (!originalUrl) return {};
    let picUrl = originalUrl;
    if (originalUrl.includes("starheads/")) {
      picUrl = originalUrl.replace(/starheads\/\d+/, "starheads/800");
    } else if (originalUrl.includes("albumcover/")) {
      picUrl = originalUrl.replace(/albumcover\/\d+/, "albumcover/800");
    }
    return {
      artwork: picUrl,
    };
  } catch (e) {
    return {};
  }
}

module.exports = {
  platform: "酷我",
  author: "玥然OvO",
  version: "1.0.2",
  appVersion: ">0.1.0-alpha.0",
  srcUrl: "https://xhys.xisohi.dpdns.org/MusicFree/酷我.js",
  cacheControl: "no-cache",
  hints: {
    importMusicSheet: [
      "酷我APP：自建歌单-分享-复制试听链接，直接粘贴即可",
      "H5：复制URL并粘贴，或者直接输入纯数字歌单ID即可",
      "导入时间和歌单大小有关，请耐心等待",
    ],
  },
  supportedSearchType: ["music", "album", "sheet", "artist", "lyric"],
  async search(query, page, type) {
    if (type === "music") return await searchMusic(query, page);
    if (type === "lyric") {
      const r = await searchMusic(query, page);
      return { isEnd: r ? !!r.isEnd : true, data: (r && (r.data || r.musicList)) || [] };
    }
    if (type === "album") return await searchAlbum(query, page);
    if (type === "artist") return await searchArtist(query, page);
    if (type === "sheet") return await searchMusicSheet(query, page);
  },
  getMediaSource,
  getMusicInfo,
  getAlbumInfo,
  getLyric,
  getArtistWorks,
  getTopLists,
  getTopListDetail,
  importMusicSheet,
  getRecommendSheetTags,
  getRecommendSheetsByTag,
  getMusicSheetInfo,
};