#include <AudioToolbox/AudioToolbox.h>
#include <stdio.h>
#include <stdlib.h>
#define CHECK(x) do{OSStatus st=(x);if(st!=0){fprintf(stderr,"error %d @%d\n",(int)st,__LINE__);return 1;}}while(0)
// Render the event score on macOS using the built-in General MIDI instrument.
int main(void){
 AudioComponentDescription desc={kAudioUnitType_MusicDevice,kAudioUnitSubType_DLSSynth,kAudioUnitManufacturer_Apple,0,0};
 AudioUnit unit;CHECK(AudioComponentInstanceNew(AudioComponentFindNext(NULL,&desc),&unit));
 AudioStreamBasicDescription fmt={32000,kAudioFormatLinearPCM,kAudioFormatFlagsNativeFloatPacked|kAudioFormatFlagIsNonInterleaved,4,1,4,2,32,0};
 CHECK(AudioUnitSetProperty(unit,kAudioUnitProperty_StreamFormat,kAudioUnitScope_Output,0,&fmt,sizeof(fmt)));
 CHECK(AudioUnitInitialize(unit));
 float l[512],r[512],stereo[1024];struct{UInt32 n;AudioBuffer b[2];} list={2,{{1,2048,l},{1,2048,r}}};
 int at,op,a,b,i=0;
 while(scanf("%d %d %d %d",&at,&op,&a,&b)==4){
  while(i<at){
   int count=at-i>512?512:at-i;
   AudioTimeStamp ts={.mSampleTime=i,.mFlags=kAudioTimeStampSampleTimeValid};
   AudioUnitRenderActionFlags fl=0;
   list.b[0].mDataByteSize=list.b[1].mDataByteSize=4*count;
   CHECK(AudioUnitRender(unit,&fl,&ts,0,count,(AudioBufferList*)&list));
   for(int j=0;j<count;j++){stereo[2*j]=l[j];stereo[2*j+1]=r[j];}
   fwrite(stereo,8,count,stdout);i+=count;
  }
  if(op)CHECK(MusicDeviceMIDIEvent(unit,op,a,b,0));
 }
 return 0;
}
