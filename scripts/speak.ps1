# Offline audio build. Run in PowerShell 7 with Windows Korean speech and FFmpeg.
param([switch]$PracticeOnly,[switch]$PuzzleOnly,[switch]$StudioOnly,[switch]$PhonicsOnly)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -LiteralPath $PSScriptRoot)
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$script = @'
import {clips} from './src/data/samples.ts'
import {newClips} from './src/data/practice.ts'
import {sceneClips} from './src/features/speaking/scenes.ts'
import {puzzleClips,playgroundClips} from './src/shared/hangul/puzzle.ts'
import {labClips} from './src/features/step01-hangul/phonics.ts'
import {ruleClips} from './src/features/step02-pronunciation/changes.ts'
const studio={...sceneClips,...playgroundClips()}
const phonics={...labClips(),...ruleClips}
const all={...clips,...newClips,...puzzleClips,...studio,...phonics}
console.log(JSON.stringify(process.argv[2]==='True'?phonics:process.argv[1]==='True'?studio:all))
'@
$clips = node --input-type=module -e $script "$StudioOnly" "$PhonicsOnly" | ConvertFrom-Json -AsHashtable
if (!$clips.Count) { throw 'Missing demo script' }
# Preserve reviewed recordings when rebuilding the temporary voice set.
$approvedKeys = [System.Collections.Generic.HashSet[string]]::new()
$recordings = Get-Content -Raw -LiteralPath 'scripts/lesson-voices.json' | ConvertFrom-Json -AsHashtable
foreach ($recording in $recordings.Values) {
  foreach ($name in $recording['keys']) { [void]$approvedKeys.Add($name) }
}
Add-Type -AssemblyName System.Speech
$synth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
New-Item -ItemType Directory -Path output/spring,public/voice -Force | Out-Null
$wav = Join-Path (Get-Location) 'output/spring/take.wav'
try {
  $synth.SelectVoice('Microsoft Heami Desktop')
  $synth.Rate = -1
  foreach ($key in $clips.Keys) {
    if($PracticeOnly -and $key -notmatch '^(letter|prompt|reply)-'){continue}
    if($PuzzleOnly -and $key -notmatch '^(piece|puzzle)-'){continue}
    if($approvedKeys.Contains($key)){continue}
    $line = $clips[$key]
    if ($key -notmatch '^(word|example|letter|prompt|reply|piece|puzzle|scene|rule)-[0-9]+$' -or $line -notmatch '^[가-힣 .,!?]+$') {throw 'Invalid clip'}
    $synth.Rate = if($key -match '^(prompt|piece)-'){0}elseif($key -like 'letter-*'){-2}else{-1}
    $synth.SetOutputToWaveFile($wav)
    $synth.Speak($line)
    $synth.SetOutputToNull()
    $filter='silenceremove=start_periods=1:start_threshold=-57dB:start_silence=0.07'
    if($key -like 'piece-*'){
      $filter+=',areverse,silenceremove=start_periods=1:start_threshold=-57dB:start_silence=0.09,areverse'
    }
    ffmpeg -v error -y -i $wav -af "$filter,loudnorm=I=-18:TP=-2:LRA=9" -ar 24000 -ac 1 -b:a 80k "public/voice/$key.mp3"
    if($LASTEXITCODE -ne 0){ throw $key }
    Write-Output "$key $line"
  }
} finally { $synth.Dispose() }
