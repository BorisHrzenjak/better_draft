# better *Draft*

A Chrome extension that rewrites your email drafts using any AI model from [OpenRouter](https://openrouter.ai). Pick a tone, hit enhance — that's it.

<br>

<table>
  <tr>
    <td><img src="docs/popup.jpg" alt="Popup" width="320" /></td>
    <td><img src="docs/settings.jpg" alt="Settings" width="320" /></td>
  </tr>
  <tr>
    <td align="center">Main popup</td>
    <td align="center">Settings</td>
  </tr>
</table>

<br>

## Features

- **Tone presets** — Professional, Friendly, Formal, Concise, Persuasive, Empathetic (fully editable)
- **Any model** — search and select from 300+ models available on OpenRouter, including free ones
- **Minimal UI** — dark, distraction-free design that stays out of your way

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (top right)
4. Click **Load unpacked** and select the project folder
5. The extension icon appears in your toolbar

## Setup

1. Click the extension icon → gear icon to open Settings
2. Enter your [OpenRouter API key](https://openrouter.ai/keys)
3. Select a model — type to search, or pick from the list
4. Adjust tone presets if needed, then **Save Settings**

## Usage

1. Click the extension icon
2. Paste or write your email draft
3. Select a tone
4. Click **Enhance Draft**
5. Copy the result

## Tech

Plain HTML/CSS/JS Chrome extension (Manifest V3). No build step, no dependencies.
