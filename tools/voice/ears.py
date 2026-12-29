"""목소리(Supertonic)와 받아 적는 귀 두 개(SenseVoice, Zipformer)를 여는 곳"""
import sherpa_onnx as s, numpy as np, re, json, warnings; warnings.filterwarnings('ignore')
import os
WORK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'work/');D=WORK+'m/'
def tts():
    c=s.OfflineTtsSupertonicModelConfig(); 
    for k,f in dict(duration_predictor='duration_predictor.int8.onnx',text_encoder='text_encoder.int8.onnx',vector_estimator='vector_estimator.int8.onnx',vocoder='vocoder.int8.onnx',tts_json='tts.json',unicode_indexer='unicode_indexer.bin',voice_style='voice.bin').items(): setattr(c,k,D+'st/'+f)
    m=s.OfflineTtsModelConfig(); m.supertonic=c; m.num_threads=1
    k=s.OfflineTtsConfig(); k.model=m; return s.OfflineTts(k)
def make(t,text,sid,speed,steps=12):
    g=s.GenerationConfig(); g.sid=sid; g.speed=speed; g.num_steps=steps; g.extra={'lang':'ko'}
    a=t.generate(text,g); return np.array(a.samples,dtype=np.float32),a.sample_rate
def ears():
    sv=s.OfflineRecognizer.from_sense_voice(model=D+'sv/model.int8.onnx',tokens=D+'sv/tokens.txt',language='ko',use_itn=False,num_threads=1)
    z=D+'zf/'; zf=s.OfflineRecognizer.from_transducer(encoder=z+'encoder-epoch-99-avg-1.int8.onnx',decoder=z+'decoder-epoch-99-avg-1.onnx',joiner=z+'joiner-epoch-99-avg-1.int8.onnx',tokens=z+'tokens.txt',num_threads=1)
    return sv,zf
def hear(r,x,sr):
    st=r.create_stream(); p=np.zeros(int(sr*.4),np.float32); st.accept_waveform(sr,np.concatenate([p,x,p])); r.decode_stream(st); return re.sub(r'[^가-힣0-9a-zA-Z]','',st.result.text)
