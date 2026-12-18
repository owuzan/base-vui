import { connect } from 'node:net'

// `nuxt dev` silently moves to another port when the requested one is taken; fail instead.
const port = Number(process.argv[2])
const socket = connect({ port, host: 'localhost', autoSelectFamily: true })
socket.on('connect', () => {
  console.error(`Port ${port} is already in use.`)
  process.exit(1)
})
socket.on('error', () => process.exit(0))
