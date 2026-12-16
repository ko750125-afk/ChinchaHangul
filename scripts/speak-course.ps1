# Local temporary narration. Existing recordings are never overwritten.
param([ValidateRange(0,6)][int]$Step=0)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -LiteralPath $PSScriptRoot)
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$script = @'
import { courseLines } from './scripts/course-lines.mjs'
console.log(JSON.stringify(Object.fromEntries(await courseLines(Number(process.argv[1])))))
'@
$clips=node --input-type=module -e $script "$Step" | ConvertFrom-Json -AsHashtable
if (!$clips.Count) { throw 'Missing Korean script' }
# Missing recorded audio must be restored from the original, never synthesized.
$recordings = Get-Content -Raw -LiteralPath 'scripts/lesson-voices.json' | ConvertFrom-Json -AsHashtable
$approvedKeys = [System.Collections.Generic.HashSet[string]]::new()
foreach ($recording in $recordings.Values) {
  foreach ($key in $recording['keys']) { [void]$approvedKeys.Add($key) }
}
Add-Type -AssemblyName System.Speech
$synth=[System.Speech.Synthesis.SpeechSynthesizer]::new()
New-Item -ItemType Directory -Path output/spring,public/voice/course -Force | Out-Null
$wav=Join-Path (Get-Location) "output/spring/course-$PID.wav"
$count=0
try {
  $synth.SelectVoice('Microsoft Heami Desktop')
  $synth.Rate=-1
  foreach ($key in $clips.Keys) {
    if ($key -notmatch '^(course/[0-9a-z]+|(letter|prompt|reply)-[0-9]+)$') {throw $key}
    $file="public/voice/$key.mp3"
    if(Test-Path -LiteralPath $file){continue}
    if($approvedKeys.Contains($key)){throw "Restore the recorded audio for $key from source control."}
    $synth.SetOutputToWaveFile($wav)
    $synth.Speak($clips[$key])
    $synth.SetOutputToNull()
    ffmpeg -v error -n -i $wav -af 'silenceremove=start_periods=1:start_threshold=-57dB:start_silence=0.07,loudnorm=I=-18:TP=-2:LRA=9' -ar 24000 -ac 1 -b:a 64k $file
    if($LASTEXITCODE -ne 0){ throw $key }
    $count++
    if($count%100 -eq 0) { Write-Output "Created $count clips" }
  }
  Write-Output "Created $count new clips, $($clips.Count) referenced."
} finally { $synth.Dispose() }
