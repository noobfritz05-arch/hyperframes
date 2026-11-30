import sys, json, re, subprocess
wav, tj, text = sys.argv[1], sys.argv[2], sys.argv[3]
words = text.split()
d = json.load(open(tj)); ww = d if isinstance(d, list) else d.get('words', d)
# whisper stretches the last word before a pause into the pause, so anchor on the word start
wt = [x['start'] + min(0.08, (x['end'] - x['start']) / 2) for x in ww]
dur = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',wav]))
log = subprocess.run(['ffmpeg','-i',wav,'-af','silencedetect=n=-32dB:d=0.07','-f','null','-'],capture_output=True,text=True).stderr
ss = [float(v) for v in re.findall(r'silence_start: ([0-9.]+)', log)]
se = [float(v) for v in re.findall(r'silence_end: ([0-9.]+)', log)]
# breaths shorter than 0.12 s are not caption pauses (they split words from their phrase)
keep = [(a, b) for a, b in zip(ss, se) if b - a >= 0.12]
ss, se = [a for a, _ in keep], [b for _, b in keep]
# speech segments = complement of silences
segs=[]; cur=0.0
for a,b in zip(ss,se):
    if a-cur>0.05: segs.append([cur,a])
    cur=b
if dur-cur>0.05: segs.append([cur,dur])
# map our words to whisper words by text matching; interpolate the rest
import difflib
norm=lambda w: re.sub(r'[^a-zäöüß]','',w.lower())
A=[norm(w) for w in words]; B=[norm(x.get('text',x.get('word',''))) for x in ww]
mids=[None]*len(words)
for blk in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
    for j in range(blk.size): mids[blk.a+j]=wt[blk.b+j]
n=len(words)
known=[i for i in range(n) if mids[i] is not None]
for i in range(n):
    if mids[i] is None:
        lo=max([k for k in known if k<i],default=None); hi=min([k for k in known if k>i],default=None)
        if lo is None: mids[i]=mids[hi]-0.1*(hi-i)
        elif hi is None: mids[i]=mids[lo]+0.1*(i-lo)
        else: mids[i]=mids[lo]+(mids[hi]-mids[lo])*(i-lo)/(hi-lo)
def seg_of(t):
    best=min(range(len(segs)), key=lambda k: 0 if segs[k][0]<=t<=segs[k][1] else min(abs(t-segs[k][0]),abs(t-segs[k][1])))
    return best
assign=[]; last=0
for t in mids:
    k=max(last, seg_of(t)); assign.append(k); last=k
# a word ending in punctuation that landed right after a pause belongs before it:
# "Durst | haben? Nimm" -> "Durst haben? | Nimm" (whisper often runs late mid-take)
pun = lambda w: re.search(r'[,.!?;:]$', w) is not None
changed = True
while changed:
    changed = False
    for i in range(1, n):
        if assign[i] > assign[i-1] and pun(words[i]) and not pun(words[i-1]):
            assign[i] = assign[i-1]; changed = True
# a sentence end closes its segment: words after it move to the next segment
for i in range(n-1):
    if re.search(r'[.!?]$', words[i]) and assign[i+1]==assign[i] and assign[i]+1<len(segs):
        for j in range(i+1,n):
            if assign[j]==assign[i]: assign[j]+=1
# a pause one word away from punctuation belongs at the punctuation:
# "Straße, beim | Fenster" -> "Straße, | beim Fenster"
punct=lambda w: re.search(r'[,.!?;:]$', w) is not None
for i in range(1, n-1):
    if assign[i] != assign[i+1] and not punct(words[i]) and punct(words[i-1]) and assign[i-1] == assign[i]:
        assign[i] = assign[i+1]
syl=lambda w: max(1, len(re.findall(r'[aeiouäöüy]+', w.lower())))
out=[]
for k,(a,b) in enumerate(segs):
    idx=[i for i in range(n) if assign[i]==k]
    if not idx: continue
    tot=sum(syl(words[i]) for i in idx); t=a
    for j,i in enumerate(idx):
        d_=(b-a)*syl(words[i])/tot
        out.append([words[i], round(t,3), round(t+d_,3), j==len(idx)-1]); t+=d_
print(json.dumps(out, ensure_ascii=False))
