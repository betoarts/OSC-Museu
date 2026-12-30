import { io } from 'socket.io-client';
import { Capacitor, registerPlugin } from '@capacitor/core';
import './style.css';
import { bindPlayInput } from './play-input.js';
import { readActivationCount, recordActivation } from './activation-counter.js';

const DEFAULT_SETTINGS = { address: '/composition/columns/2/connect', port: 7000, hosts: ['172.30.4.106', '172.30.4.107', '172.30.4.108'], cooldown: 20 };
const SETTINGS_KEY = 'osc-museu-settings-v1';
const isNativeAndroid = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
const Osc = registerPlugin('Osc');
const socket = isNativeAndroid ? null : io();
const playButton = document.getElementById('play-btn');
const playVideo = document.getElementById('play-video');
const waitingScreen = document.getElementById('waiting-screen');
const waitingVideo = document.getElementById('waiting-video');
const settingsTrigger = document.getElementById('settings-trigger');
const settingsDialog = document.getElementById('settings-dialog');
const settingsForm = document.getElementById('settings-form');
const settingsError = document.getElementById('settings-error');
let settings = { ...DEFAULT_SETTINGS };
try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    if (saved && validSettings(saved)) settings = saved;
} catch (error) {
    console.error('Não foi possível carregar as configurações:', error);
}
let playAvailableAt = 0;
let cooldownTimer;
const videoElements = { play: playVideo, waiting: waitingVideo };
const videoDefaults = { play: '/intro.mp4', waiting: '/waiting.mp4' };
const videoNames = { play: 'Padrão do aplicativo', waiting: 'Padrão do aplicativo' };
const videoUrls = {};

function openVideoDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('osc-museu-videos', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('videos');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function readVideos() {
    const db = await openVideoDatabase();
    try {
        return await new Promise((resolve, reject) => {
            const transaction = db.transaction('videos', 'readonly');
            const store = transaction.objectStore('videos');
            const play = store.get('play');
            const waiting = store.get('waiting');
            transaction.oncomplete = () => resolve({ play: play.result, waiting: waiting.result });
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error || new Error('Leitura cancelada'));
        });
    } finally { db.close(); }
}

async function saveVideos(changes) {
    const db = await openVideoDatabase();
    try {
        await new Promise((resolve, reject) => {
            const transaction = db.transaction('videos', 'readwrite');
            const store = transaction.objectStore('videos');
            for (const [key, value] of Object.entries(changes)) {
                if (value === null) store.delete(key);
                else store.put(value, key);
            }
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error || new Error('Gravação cancelada'));
        });
    } finally { db.close(); }
}

function applyVideo(key, file) {
    const element = videoElements[key];
    const previousUrl = videoUrls[key];
    const url = file ? URL.createObjectURL(file) : videoDefaults[key];
    videoUrls[key] = file ? url : null;
    videoNames[key] = file ? file.name : 'Padrão do aplicativo';
    element.pause();
    element.src = url;
    element.load();
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    if ((key === 'play' && !playButton.hidden) || (key === 'waiting' && !waitingScreen.hidden)) {
        element.play().catch(() => {});
    }
}

function validateVideo(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.size || (file.type && !file.type.startsWith('video/'))) {
            reject(new Error('Selecione um arquivo de vídeo válido.'));
            return;
        }
        const video = document.createElement('video');
        const url = URL.createObjectURL(file);
        const timeout = setTimeout(() => finish(false), 15000);
        function finish(valid) {
            clearTimeout(timeout);
            video.removeAttribute('src');
            video.load();
            URL.revokeObjectURL(url);
            if (valid) resolve();
            else reject(new Error('Não foi possível abrir o vídeo. Use um formato compatível com o tablet.'));
        }
        video.preload = 'metadata';
        video.onloadedmetadata = () => finish(true);
        video.onerror = () => finish(false);
        video.src = url;
    });
}

if (isNativeAndroid) {
    readVideos().then((videos) => {
        for (const key of ['play', 'waiting']) if (videos[key]) applyVideo(key, videos[key]);
    }).catch((error) => console.error('Não foi possível carregar os vídeos salvos:', error));
}

function validSettings(value) {
    return typeof value.address === 'string' && /^\/[\x21-\x7e]{0,254}$/.test(value.address) &&
        Number.isInteger(value.port) && value.port >= 1 && value.port <= 65535 &&
        Array.isArray(value.hosts) && value.hosts.length > 0 && value.hosts.length <= 20 &&
        value.hosts.every((host) => typeof host === 'string' && /^(\d{1,3}\.){3}\d{1,3}$/.test(host) && host.split('.').every((part) => Number(part) <= 255)) &&
        Number.isInteger(value.cooldown) && value.cooldown >= 0 && value.cooldown <= 86400;
}

function openSettings() {
    const countDisplay = document.getElementById('activation-count');
    try {
        countDisplay.textContent = readActivationCount(localStorage).toLocaleString('pt-BR');
    } catch (error) {
        countDisplay.textContent = 'Indisponível';
        console.error('Não foi possível ler o contador:', error);
    }
    const fields = settingsForm.elements;
    fields.address.value = settings.address;
    fields.port.value = settings.port;
    fields.hosts.value = settings.hosts.join('\n');
    fields.cooldown.value = settings.cooldown;
    fields.playFile.value = '';
    fields.waitingFile.value = '';
    fields.resetPlay.checked = false;
    fields.resetWaiting.checked = false;
    document.getElementById('play-file-name').textContent = videoNames.play;
    document.getElementById('waiting-file-name').textContent = videoNames.waiting;
    settingsError.textContent = '';
    settingsDialog.showModal();
}

if (isNativeAndroid) {
    settingsTrigger.hidden = false;
    let holdTimer;
    settingsTrigger.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        holdTimer = setTimeout(openSettings, 3000);
    });
    for (const name of ['pointerup', 'pointercancel', 'pointerleave']) {
        settingsTrigger.addEventListener(name, () => clearTimeout(holdTimer));
    }
    settingsTrigger.addEventListener('contextmenu', (event) => event.preventDefault());
}

document.getElementById('settings-cancel').addEventListener('click', () => settingsDialog.close());
settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = settingsForm.elements;
    const next = {
        address: fields.address.value.trim(),
        port: Number(fields.port.value),
        hosts: fields.hosts.value.split(/[\n,]+/).map((host) => host.trim()).filter(Boolean),
        cooldown: Number(fields.cooldown.value),
    };
    if (!validSettings(next)) {
        settingsError.textContent = 'Confira o endereço OSC, porta (1–65535), IPs IPv4 e tempo (0–86400 segundos).';
        return;
    }
    const playFile = fields.playFile.files[0];
    const waitingFile = fields.waitingFile.files[0];
    if ((playFile && fields.resetPlay.checked) || (waitingFile && fields.resetWaiting.checked)) {
        settingsError.textContent = 'Escolha um novo vídeo ou marque a restauração do padrão, não ambos.';
        return;
    }
    const submit = settingsForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    settingsError.textContent = 'Salvando configurações e vídeos...';
    try {
        if (playFile) await validateVideo(playFile);
        if (waitingFile) await validateVideo(waitingFile);
        const changes = {};
        if (playFile) changes.play = playFile;
        else if (fields.resetPlay.checked) changes.play = null;
        if (waitingFile) changes.waiting = waitingFile;
        else if (fields.resetWaiting.checked) changes.waiting = null;
        if (Object.keys(changes).length) {
            await saveVideos(changes);
            for (const [key, file] of Object.entries(changes)) applyVideo(key, file);
        }
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
        settings = next;
        settingsDialog.close();
    } catch (error) {
        settingsError.textContent = error.message || 'Não foi possível salvar. Verifique o espaço disponível no tablet.';
    } finally {
        submit.disabled = false;
    }
});

function showWaitingScreen() {
    playButton.hidden = true;
    playVideo.pause();
    waitingScreen.hidden = false;
    waitingVideo.currentTime = 0;
    waitingVideo.play().catch(() => {});
}

function restorePlayScreen() {
    waitingVideo.pause();
    waitingScreen.hidden = true;
    playButton.hidden = false;
    playVideo.play().catch(() => {});
}

async function sendPlayCommand() {
    if (isNativeAndroid) {
        await Osc.send({
            address: settings.address,
            value: 1,
            hosts: settings.hosts,
            port: settings.port,
        });
        return;
    }

    // Browser fallback retained for the local web version.
    socket.emit('play');
}

bindPlayInput(playButton, () => {
    if (Date.now() < playAvailableAt) {
        return;
    }

    const cooldownMs = settings.cooldown * 1000;
    playAvailableAt = Date.now() + cooldownMs;
    try {
        recordActivation(localStorage);
    } catch (error) {
        console.error('Não foi possível salvar o contador:', error);
    }
    showWaitingScreen();
    clearTimeout(cooldownTimer);
    cooldownTimer = setTimeout(restorePlayScreen, cooldownMs);

    // The video itself is the controller: each touch sends the OSC Play command.
    sendPlayCommand().catch((error) => {
        console.error('Unable to send the OSC Play command:', error);
    });

    // A user gesture is required by browsers before entering native fullscreen.
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {
            // Visual fullscreen still covers the complete viewport if the browser denies it.
        });
    }
});
