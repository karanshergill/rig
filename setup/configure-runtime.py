import pathlib,os,pwd,subprocess,json
base=pathlib.Path('/home/me/rig'); u=pwd.getpwnam('me')
for name,body in [('subagents.json',"{\n  \"maxConcurrent\": 1,\n  \"maxConcurrentForeground\": 1,\n  \"maxSubagentDepth\": 1,\n  \"backgroundByDefault\": false,\n  \"workflowsEnabled\": false,\n  \"schedulingEnabled\": false,\n  \"agentMentions\": \"off\",\n  \"disableDefaultAgents\": true,\n  \"fallbackSubagent\": \"none\",\n  \"packageAgents\": false,\n  \"packageWorkflows\": false,\n  \"strictAgentFiles\": true\n}\n"),('mcp.json',"{\n  \"mcpServers\": {\n    \"chrome-devtools\": {\n      \"type\": \"stdio\",\n      \"command\": \"/home/me/.local/bin/chrome-devtools-mcp\",\n      \"args\": [\n        \"--browser-url=http://127.0.0.1:9222\",\n        \"--no-usage-statistics\",\n        \"--no-performance-crux\"\n      ],\n      \"enabled\": false\n    }\n  }\n}\n")]:
 p=base/'.pi'/name
 if p.exists() and p.read_text()!=body: raise RuntimeError('Existing config differs: '+str(p))
 p.write_text(body); os.chown(p,u.pw_uid,u.pw_gid); p.chmod(0o640)
p=subprocess.run(['runuser','-u','me','--','env','PI_OFFLINE=1','/home/me/.local/bin/pi','--offline','--approve','--help'],cwd=base,capture_output=True,text=True,timeout=90)
log=base/'state/pi-load-check.txt'; log.write_text(p.stdout+'\nSTDERR:\n'+p.stderr); os.chown(log,u.pw_uid,u.pw_gid); log.chmod(0o640)
print('PI_LOAD_EXIT',p.returncode)
print('STDERR',p.stderr[-4500:])
print('OUTPUT_HEAD',p.stdout[:1300])
q=subprocess.run(['runuser','-l','me','-c','command -v pi'],capture_output=True,text=True)
print('LOGIN_PI_PATH',q.stdout.strip())
print('Configurations saved; Chrome MCP disabled; no model or target call.')
