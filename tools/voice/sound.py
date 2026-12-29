"""한글을 소리 나는 대로 바꿉니다. 받아 적은 말이 맞는지 견줄 때 씁니다"""
from difflib import SequenceMatcher as Q
CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';JUNG='ㅏㅔㅑㅖㅓㅔㅕㅖㅗㅘㅚㅚㅛㅜㅝㅚㅟㅠㅡㅣㅣ'
JONG=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']
SPLIT={'ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ'}
REP=dict(zip('ㄱㄲㅋㄷㅅㅆㅈㅊㅌㅎㅂㅍㄴㄹㅁㅇ','ㄱㄱㄱㄷㄷㄷㄷㄷㄷㄷㅂㅂㄴㄹㅁㅇ'));TENSE=dict(zip('ㄱㄷㅂㅅㅈ','ㄲㄸㅃㅆㅉ'));ASP=dict(zip('ㄱㄷㅂㅈ','ㅋㅌㅍㅊ'))
def say_(w):
    L=[]
    for c in w:
        n=ord(c)-0xac00
        if not 0<=n<11172: L.append([c,'','']);continue
        L.append([CHO[n//588],JUNG[n%588//28],JONG[n%28]])
    for i,l in enumerate(L):
        j=l[2];nx=L[i+1] if i+1<len(L) else None
        if not j:continue
        a,b=(SPLIT[j] if j in SPLIT else ('',j))
        if nx and nx[0]=='ㅇ':
            if b=='ㅎ': l[2]=a; nx[0]=a or 'ㅇ'; l[2]='' if a else ''
            elif b=='ㅇ': pass
            else:
                if b in'ㄷㅌ' and nx[1]=='ㅣ': b={'ㄷ':'ㅈ','ㅌ':'ㅊ'}[b]
                if a and b=='ㅅ': b='ㅆ'
                l[2]=REP.get(a,'') if a else '';nx[0]=b
        else:
            if nx and b=='ㅎ' and nx[0] in ASP: nx[0]=ASP[nx[0]];l[2]=REP.get(a,'');continue
            if nx and nx[0]=='ㅎ' and REP.get(b) in ASP and b not in 'ㅅㅆ': nx[0]=ASP[REP[b]] if b!='ㅈ' else 'ㅊ';l[2]=REP.get(a,'');continue
            k=(('ㄱ' if j=='ㄺ' else 'ㅂ' if j=='ㄼ' and False else 'ㅁ' if j=='ㄻ' else 'ㅂ' if j in('ㅄ','ㄿ') else REP[a]) if a else REP[b])
            if j=='ㄼ': k='ㅂ' if nx else 'ㄹ'
            if nx and k in 'ㄱㄷㅂ' and nx[0] in TENSE: nx[0]=TENSE[nx[0]]
            if nx and k in 'ㄱㄷㅂ' and nx[0] in 'ㄴㅁ': k={'ㄱ':'ㅇ','ㄷ':'ㄴ','ㅂ':'ㅁ'}[k]
            if nx and (k,nx[0]) in (('ㄴ','ㄹ'),('ㄹ','ㄴ')): k='ㄹ';nx[0]='ㄹ'
            l[2]=k
    return ''.join(''.join(l) for l in L)
