# Voz de reserva (Piper, roda aqui no servidor, sem conta e sem custo).
# Lê {"frases": [...]} da entrada, grava um WAV e imprime os tempos de cada frase em JSON.
import json, os, sys, wave
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

modelo = os.environ.get('PIPER_MODELO', '/opt/vozes/pt_BR-faber-medium.onnx')
pedido = json.load(sys.stdin)
frases = [f for f in pedido.get('frases', []) if f.strip()]
voz = PiperVoice.load(modelo)
cfg = SynthesisConfig(length_scale=float(pedido.get('ritmo', 1.08)))
partes, tempos, t, sr = [], [], 0.0, None
for f in frases:
    blocos = [c for c in voz.synthesize(f, syn_config=cfg)]
    if not blocos:
        continue
    sr = blocos[0].sample_rate
    audio = np.concatenate([c.audio_float_array for c in blocos])
    ini = t
    t += len(audio) / sr
    tempos.append({'ini': round(ini, 3), 'fim': round(t, 3)})
    partes.append(audio)
    pausa = np.zeros(int(sr * 0.28), dtype=audio.dtype)
    partes.append(pausa)
    t += len(pausa) / sr
if not partes:
    print(json.dumps({'tempos': []}))
    sys.exit(0)
dados = np.clip(np.concatenate(partes), -1, 1)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((dados * 32767).astype(np.int16).tobytes())
print(json.dumps({'tempos': tempos}))
