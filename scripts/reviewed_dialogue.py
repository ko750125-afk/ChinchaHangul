"""Reuse reviewed dialogue audio in both the player and the vocabulary deck."""
import subprocess
from pathlib import Path

_REVIEWED = {
    "ep-hana-06": "휴, 다행이다. 가자!",
    "ep-kdrama-07": "너는? 여긴 무슨 일로 왔어?",
    "kd-ep02-l03": "자, 이거부터 마셔. 따뜻한 카페라떼 사 왔어.",
    "kd-ep09-l04": "에이, 바빠서 답을 못 하셨거나 회의 중이시겠지.",
    "kd-ep11-l07": "당연하지! 그리고 네 실력이면 충분히 승산 있어.",
    "kd-ep12-l04": "네가 밤새 같이 도와줘서 진짜 덕분에 살았어.",
}


def use_reviewed_line(key: str, text: str, wav: Path) -> bool:
    if key not in _REVIEWED:
        return False
    if text != _REVIEWED[key]:
        raise ValueError(f"Update the reviewed voice and text together for {key}")
    source = Path(__file__).resolve().parents[1] / "public/audio/step-voca-ko" / f"{key}.mp3"
    wav.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(source),
         "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le", str(wav)],
        check=True,
    )
    return True
