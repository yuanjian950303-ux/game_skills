"""Original instrumental cues and percussive effects, 32 kHz stereo."""
import numpy as np, subprocess, sys
from scipy.signal import butter,sosfilt
R=32000
rng=np.random.default_rng(82)
def band(x,lo,hi):return sosfilt(butter(2,[lo,hi],fs=R,btype='bandpass',output='sos'),x,axis=0)
def write(k,y):
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-b:a','160k','assets/'+k+'.mp3'],input=y.astype('f').tobytes(),check=True)
def score(boss):
 u=R*15/(170 if boss else 148)
 bars=32;events=[]
 for ch,(prog,vol,pan) in enumerate([(30,95,47),(34,106,64),(48,85,90),(29,82,82),(0,94,33),(40,97,58),(61,82,70),(49,70,55),(47,88,64),(0,112,64),(81,61,77)]):
  events.extend([(0,192+ch,prog,0),(0,176+ch,7,vol),(0,176+ch,10,pan),(0,176+ch,91,33)])
 def note(ch,n,t,d,v):
  events.extend([(round(u*t),144+ch,n,int(v)),(round(u*(t+d)),128+ch,n,0)])
 # Chord inversions share upper notes across shifts in the bass.
 chords={36:[64,67,71],38:[62,66,69],40:[64,67,71],35:[63,66,71],33:[60,64,69],31:[62,67,71],32:[63,68,72],29:[60,65,69],34:[62,65,70]}
 harmony=[36,38,40,31,36,33,35,35,40,38,36,38,33,36,35,35] if not boss else [40,36,33,35,40,36,29,35,40,40,36,33,38,36,35,35]
 # Call and response in E minor, a different minor-second figure for the siege.
 hook=[
 [(0,76,3),(3,79,2),(6,83,5),(12,81,2),(14,79,2)],
 [(0,78,6),(6,74,3),(10,76,2),(12,78,4)],
 [(0,79,3),(3,83,2),(6,88,6),(12,86,2),(14,83,2)],
 [(0,81,5),(6,79,2),(8,78,2),(10,74,5)],
 [(0,76,3),(3,79,2),(6,83,3),(9,86,3),(12,88,4)],
 [(0,88,6),(6,84,2),(8,83,2),(10,81,5)],
 [(0,78,3),(3,79,2),(6,78,4),(10,75,5)],
 [(0,71,6),(8,75,2),(10,76,2),(12,78,2),(14,83,2)]]
 fight=[[(0,83,2),(2,84,2),(4,83,3),(7,79,2),(10,76,5)],[(0,79,5),(6,76,3),(10,72,2),(12,74,4)],[(0,76,3),(3,81,3),(6,84,4),(10,83,2),(12,81,4)],[(0,78,5),(6,75,2),(8,71,3),(12,83,3)]]
 for bar in range(bars):
  z=bar*16;key=harmony[bar%16];c=chords[key];heavy=bar<8 or bar>=16;fill=bar%4==3
  for n in c:note(2,n,z,15.75,74 if heavy else 51)
  for j in range(8):
   n=(c+[c[0]+12]+c[::-1]+[c[1]])[j]
   note(4,n+(12 if bar>=24 else 0),z+j*2,1.84,83 if not heavy else 61)
   note(1,key+(12 if j==7 else 0),z+j*2,1.86,103 if j%2==0 else 82)
   if heavy:note(3,key+7,z+j*2,1.24,81)
  for j in ([0,3,6,8,11,14] if heavy else [0,6,10]):
   for n in [key+12,key+19]:note(0,n,z+j,1.58 if j else 2.8,96)
  for j in ([0,3,6,8,10,14] if boss else [0,6,8,11]):
   note(9,36,z+j,.8,122)
  for j in range(0,16,1 if fill else 2):note(9,46 if j==14 else 42,z+j,.75,77 if j%4==0 else 55)
  for j in [4,12]:note(9,38,z+j,1,121)
  if fill:
   for j,n in enumerate([48,47,45,41]):note(9,n,z+12+j,.8,108)
  if bar%4==0:note(9,49,z,4,102)
  if bar%8==0 or boss:note(8,key+12,z,3,104)
  if 8<=bar<16:
   for j,n in enumerate([c[2],c[1],c[0],c[1]]):note(6,n,z+j*4,2.9,95)
  else:
   for j,n,d in (fight[bar%4] if boss else hook[bar%8]):
    note(5,n,z+j,d-.1,109)
    note(10,n-12,z+j,d-.18,89)
    if bar>=16 or boss:note(6,n-12,z+j,d-.15,93)
    if bar>=24:note(4,n,z+j,d-.14,99)
 events.append((round(bars*16*u+R*2),0,0,0))
 raw=subprocess.check_output([sys.argv[1]],input=''.join('%d %d %d %d\n'%e for e in sorted(events)).encode())
 y=np.frombuffer(raw,dtype='f').reshape(-1,2).astype(float)
 k=round(bars*16*u);y[:len(y)-k]+=y[k:];y=y[:k]
 y=band(y,35,14500);y*=.175/np.std(y)
 for bar in range(bars):
  for j in [0,6,8,11] if not boss else [0,3,6,8,10,14]:
   i=round(u*(16*bar+j));t=np.arange(min(5000,k-i))/R
   y[i:i+len(t)]+=(.53*np.sin(2*np.pi*(49*t-1.6*np.exp(-78*t)))*np.exp(-22*t))[:,None]
 write('siege' if boss else 'rush',.87*np.tanh(1.45*y))
def shot(k):
 t=np.arange(16000)/R
 def noise(l,h):return band(rng.normal(size=len(t)),l,h)
 def pulse(x,a,f):return np.exp(-a*x)*np.sin(6.283*(x*f-1.3*np.exp(-75*x)))
 y=noise(1100,11600)*np.exp(-124*t)*1.5+noise(91,730)*np.exp(-31*t)*3.4+pulse(t,31,91)*.97
 for start,f in [(.032,1700),(.054,3800),(.09,1100),(.17,690)]:
  i=int(start*R);x=t[:-i]
  y[i:]+=(noise(1500,8000)[:-i]*.28+pulse(x,184,f)*.32)*np.exp(-x*(220 if start<.06 else 49))
 y=np.tanh(y*1.55)
 z=np.stack([y+.22*np.roll(y,2050),y+.24*np.roll(y,2420)],axis=1)
 write(k,z*.74)
for k in ['shot1','shot2','shot3']:shot(k)
score(False);score(True)
