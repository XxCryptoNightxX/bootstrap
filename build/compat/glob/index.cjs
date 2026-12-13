'use strict'
// cspell:words nonull
const fs = require('node:fs')
const path = require('node:path')
const { EventEmitter } = require('node:events')
const modern = require('secure-glob')
const normalize = pattern => process.platform === 'win32' && typeof pattern === 'string' ? pattern.replace(/\\/g, '/') : pattern

function sync(pattern, options = {}) {
  const found = modern.globSync(normalize(pattern), options).map(normalize)
  return options.nonull && found.length === 0 ? [pattern] : found
}

class Glob extends EventEmitter {
  constructor(pattern, options, callback) {
    super()
    if (typeof options === 'function') { callback = options; options = {} }
    options ||= {}
    this.modern = new modern.Glob(normalize(pattern), options)
    this.statCache = {}
    this.found = []
    this.aborted = false
    const finish = found => {
      if (this.aborted) return
      this.found = options.nonull && found.length === 0 ? [pattern] : found
      for (const file of this.found) {
        try { this.statCache[file] = fs.statSync(path.resolve(options.cwd || process.cwd(), file)) } catch {}
      }
    }
    if (options.sync) {
      finish(sync(pattern, options))
      if (callback) process.nextTick(() => callback(null, this.found))
      return
    }
    this._stream = modern.globStream(normalize(pattern), options)
    const found = []
    this._stream.on('data', file => { file = normalize(file); found.push(file); this.emit('match', file) })
    this._stream.once('error', error => { if (callback) callback(error); else this.emit('error', error) })
    this._stream.once('end', () => {
      if (this.aborted) return
      finish(found)
      if (callback) callback(null, this.found)
      this.emit('end', this.found)
    })
  }
  abort() { this.aborted = true; this._stream?.destroy(); this.emit('abort') }
  pause() { this._stream?.pause() }
  resume() { this._stream?.resume() }
  walk() { return this.modern.walk() }
  walkSync() { return this.modern.walkSync() }
  iterate() { return this.modern.iterate() }
  iterateSync() { return this.modern.iterateSync() }
  stream() { return this.modern.stream() }
  streamSync() { return this.modern.streamSync() }
  [Symbol.iterator]() { return this.iterateSync() }
  [Symbol.asyncIterator]() { return this.iterate() }
}

function glob(pattern, options, callback) { return new Glob(pattern, options, callback) }
glob.sync = sync
glob.globSync = sync
glob.glob = glob
glob.Glob = Glob
glob.GlobSync = class { constructor(pattern, options) { this.found = sync(pattern, options) } }
glob.hasMagic = modern.hasMagic
module.exports = glob
module.exports.glob = modern.glob
module.exports.globSync = modern.globSync
module.exports.globStream = modern.globStream
module.exports.globStreamSync = modern.globStreamSync
module.exports.globIterate = modern.globIterate
module.exports.globIterateSync = modern.globIterateSync
module.exports.escape = modern.escape
module.exports.unescape = modern.unescape
