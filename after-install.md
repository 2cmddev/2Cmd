# 2Cmd for Hermes installed

Enable it if you did not install with `--enable`:

```bash
hermes plugins enable 2cmd
```

Restart Hermes or the gateway after enabling.

In shared gateways, restrict `/2cmd` to trusted users with Hermes slash-command access controls; runtime mode is process-local.

Commands:

- `/2cmd [hindsight|reuse|pushback|scout|off]`
- `/2cmd-review [target]`
- `/2cmd-audit [target]`
- `/2cmd-debt`
- `/2cmd-gain`
- `/2cmd-help`

Bundled skills are available as `2cmd:2cmd`, `2cmd:2cmd-review`, `2cmd:2cmd-audit`, `2cmd:2cmd-debt`, `2cmd:2cmd-gain`, and `2cmd:2cmd-help`.
