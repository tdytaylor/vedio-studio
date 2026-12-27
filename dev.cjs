const esbuild = require('esbuild')
const { execFile } = require('node:child_process')
const fs = require('node:fs')
async function start() {
  const ctx = await esbuild.context({
    entryPoints: ['app.jsx'], bundle: true, outdir: 'preview',
    sourcemap: true, logLevel: 'info'
  })
  await ctx.watch()
  await ctx.rebuild()
  const { port } = await ctx.serve({ host: '127.0.0.1', servedir: 'preview' })
  const url = 'http://127.0.0.1:' + port
  console.log('Video Studio: ' + url + '  |  Ctrl+C to stop')
  fs.writeFileSync('preview-url.txt', url)
  if (process.argv.includes('--open')) {
    execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url])
  }
}
start().catch(error=>{console.error(error);process.exit(1)})
