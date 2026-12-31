import subprocess
subprocess.run('npx esbuild src/main.js --bundle --minify --format=iife --outfile=b.js',shell=True,check=True)
js=open('b.js').read().replace('</script','<\\/script')
open('SPEED_F1.html','w').write(open('shell.html').read().replace('/*JS*/',js))
