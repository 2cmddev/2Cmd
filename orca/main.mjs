// The worker half: only a worker may type into a terminal, so the panel asks it to.
export default function activate(orca) {
  orca.panels.handle('send', async ({ terminalId, text, enter }) => {
    if (typeof terminalId !== 'string' || typeof text !== 'string' || !text.startsWith('/') && !text.startsWith('$')) return { accepted: false }
    return orca.host.call('terminal.sendText', { terminalId, text, enter: enter === true })
  })
}
