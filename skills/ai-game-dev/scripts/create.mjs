import {mkdirSync, cpSync, writeFileSync, readdirSync} from 'node:fs'
import {resolve, join} from 'node:path'
const [dir, title='星轨', appId='com.example.startrail', platforms='web', ...extra] = process.argv.slice(2)
if (!dir || extra.length || !['web','android','ios','both'].includes(platforms) ||
    !/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/.test(appId) ||
    !/^[\p{L}\p{N} _-]{1,48}$/u.test(title) || !title.trim())
  throw Error('node create.mjs <new-dir> [title] [com.example.game] [web|android|ios|both]')
// A plain project name uses the workspace output folder. Respect explicit paths.
const root=dir.includes('/') || dir==='.' || dir==='..' ? resolve(dir) : resolve('output',dir)
mkdirSync(root,{recursive:true})
if(readdirSync(root).length) throw Error('Refusing to overwrite a non-empty project')
const targets=platforms==='both'?['android','ios']:platforms==='web'?[]:[platforms]
const pkg={name:'game-client',private:true,scripts:{start:'python3 -m http.server 8080 --bind 127.0.0.1 --directory www'}}
function json(file,value){writeFileSync(join(root,file),JSON.stringify(value,null,2)+'\n',{flag:'wx'})}
if(targets.length){
  pkg.dependencies={'@capacitor/core':'^8.0.0'}
  pkg.devDependencies={'@capacitor/cli':'^8.0.0'}
  for(const platform of targets){
    pkg.dependencies['@capacitor/'+platform]='^8.0.0'
    pkg.scripts['add:'+platform]='cap add '+platform
    pkg.scripts['sync:'+platform]='cap sync '+platform
  }
  json('capacitor.config.json',{appId,appName:title,webDir:'www'})
}
json('package.json',pkg)
cpSync(new URL('../assets/www/',import.meta.url),join(root,'www'),{recursive:true})
writeFileSync(join(root,'www','title.js'),'document.title='+JSON.stringify(title)+'\n')
writeFileSync(join(root,'.gitignore'),'node_modules/\n.DS_Store\n*.keystore\n*.jks\n.env*\n')
console.log(root, 'npm start', ...targets.map(p=>'npm install then npm run add:'+p))
