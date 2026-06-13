let currentSong = new Audio();
let songs = [];
let currentIndex = 0;

const albumFolders = ["cs", "diljit", "juicewrld", "ncs", "phonks", "random"];

// Clean song names automatically
function cleanName(name) {
    name = decodeURIComponent(name);  
    name = name.replace(".mp3", "");
    name = name.replace(/copy/gi, "");
    name = name.replace(/\(.*official.*\)/gi, "");
    name = name.replace(/[_\-]+/g, " ");
    name = name.replace(/\s+/g, " ").trim();

    return name.charAt(0).toUpperCase() + name.slice(1);
}

async function getSongs(folder) {
    let req = await fetch(`/${folder}/`);
    let html = await req.text();
    let div = document.createElement("div");
    div.innerHTML = html;
    let anchors = div.getElementsByTagName("a");
    let list = [];

    for (let a of anchors) {
        let name = a.href.split("/").pop();
        if (name.endsWith(".mp3")) {
            list.push(name);
        }
    }
    return list;
}

async function displayAlbums() {
    let cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = "";

    for (let folder of albumFolders) {
        let req = await fetch(`/songs/${folder}/info.json`);
        if (!req.ok) continue;
        let info = await req.json();

        let title = cleanName(info.title);
        let desc = cleanName(info.description);

        cardContainer.innerHTML += `
            <div class="card" data-folder="${folder}">
                <div class="play flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24">
                        <path d="M5 20V4L19 12L5 20Z"/>
                    </svg>
                </div>
                <img src="/songs/${folder}/cover.jpg" class="rounded-lg object-cover w-full h-auto">
                <h2>${title}</h2>
                <p>${desc}</p>
            </div>`;
    }

    document.querySelectorAll(".card").forEach(card => {
        card.onclick = async () => {
            let folder = card.dataset.folder;
            songs = await getSongs(`songs/${folder}`);
            currentIndex = 0;
            loadSong(songs[currentIndex], folder);
            displaySongList(folder);
        };
    });
}

function loadSong(song, folder) {
    currentSong.src = `/songs/${folder}/${song}`;
    document.querySelector(".songinfo").innerHTML = cleanName(song);
    currentSong.play();
    document.getElementById("play").src = "img/pause.svg";
}

async function displaySongList(folder) {
    let ul = document.querySelector(".songlist ul");
    ul.innerHTML = "";

    for (let s of songs) {
        ul.innerHTML += `<li data-song="${s}" data-folder="${folder}">
            ${cleanName(s)}
        </li>`;
    }

    document.querySelectorAll(".songlist ul li").forEach(li => {
        li.onclick = () => {
            currentIndex = songs.indexOf(li.dataset.song);
            loadSong(li.dataset.song, li.dataset.folder);
        };
    });
}

function secondsToTime(s) {
    let m = Math.floor(s / 60);
    let sec = Math.floor(s % 60);
    if (sec < 10) sec = "0" + sec;
    return `${m}:${sec}`;
}

document.getElementById("play").onclick = () => {
    if (currentSong.paused) {
        currentSong.play();
        play.src = "img/pause.svg";
    } else {
        currentSong.pause();
        play.src = "img/play.svg";
    }
};

document.getElementById("previous").onclick = () => {
    if (currentIndex > 0) {
        currentIndex--;
        loadSong(songs[currentIndex], songsFolder());
    }
};

document.getElementById("next").onclick = () => {
    if (currentIndex < songs.length - 1) {
        currentIndex++;
        loadSong(songs[currentIndex], songsFolder());
    }
};

function songsFolder() {
    return currentSong.src.split("/songs/")[1].split("/")[0];
}

currentSong.addEventListener("timeupdate", () => {
    let cur = currentSong.currentTime;
    let dur = currentSong.duration;
    document.querySelector(".songtime").innerHTML = `${secondsToTime(cur)} / ${secondsToTime(dur)}`;
    document.querySelector(".circle").style.left = (cur / dur) * 100 + "%";
});

document.querySelector(".seekbar").onclick = e => {
    let percent = e.offsetX / e.target.clientWidth;
    currentSong.currentTime = percent * currentSong.duration;
};

document.querySelector(".range input").oninput = e => {
    currentSong.volume = e.target.value;
};

displayAlbums();
