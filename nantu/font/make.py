# 화면에 나오는 글자만 담은 글꼴을 구글 글꼴에서 받는다. 글을 고치면 다시 실행: python3 nantu/font/make.py
import re,subprocess,pathlib,urllib.parse as u
d=pathlib.Path(__file__).parent;t=''.join((d.parent/f).read_text() for f in('index.html','main.js','view.js','ai.js'))
s=''.join(sorted(set(re.findall(r'[가-힣ㄱ-ㅎ]',t))|set(map(chr,range(32,127)))|set('·…')))
ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
for n,f in(('bhs','Black+Han+Sans'),('dh','Do+Hyeon')):
    c=subprocess.check_output(['curl','-s','-A',ua,f'https://fonts.googleapis.com/css2?family={f}&text={u.quote(s)}'],text=True)
    (d/f'{n}.woff2').write_bytes(subprocess.check_output(['curl','-s','-A',ua,re.search(r'url\((.*?)\)',c)[1]]));print(n,(d/f'{n}.woff2').stat().st_size)
