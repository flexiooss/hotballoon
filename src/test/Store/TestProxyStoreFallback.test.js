/* global runTest */
import {TestCase} from '@flexio-oss/code-altimeter-js'
import {HotLog, hotLogTransporter} from '@flexio-oss/js-commons-bundle/hot-log/index.js'
import {InMemoryStoreBuilder} from '../../js/Store/InMemoryStoreBuilder.js'
import {ProxyStoreBuilder} from '../../js/Store/ProxyStoreBuilder.js'
import {AsyncProxyStoreBuilder} from '../../js/Store/AsyncProxyStoreBuilder.js'
import {OnDemandProxyStoreBuilder} from '../../js/Store/OnDemandProxyStoreBuilder.js'
import {OnDemandAsyncProxyStoreBuilder} from '../../js/Store/OnDemandAsyncProxyStoreBuilder.js'
import {FakeValueObject, FakeValueObjectBuilder} from '../FakeValueObject.js'

const assert = require('assert')

const logs = []

class MessagesTransporter extends hotLogTransporter(Object) {
  commit(log) {
    logs.push(`${log.message()}`)
  }
}

HotLog.getHotLog().addTransporter(new MessagesTransporter())

const value = a => new FakeValueObjectBuilder().a(a).build()
const FALLBACK = value(-1)
const wait = () => new Promise(resolve => setTimeout(resolve, 50))

const failOnZero = data => {
  if (data.a() === 0) throw new Error('evaluation error')
  return value(data.a() * 10)
}
const asyncFailOnZero = async data => failOnZero(data)

export class TestProxyStoreFallback extends TestCase {
  setUp() {
    this.store = new InMemoryStoreBuilder()
      .type(FakeValueObject)
      .initialData(value(0))
      .build()
  }

  #builder(builder, mapper) {
    return builder.type(FakeValueObject).store(this.store).mapper(mapper)
  }

  async #assertFallbackThenRecovery(proxy, read) {
    assert.deepStrictEqual(await read(proxy), FALLBACK, 'error at build')
    this.store.set(value(1))
    await wait()
    assert.deepStrictEqual(await read(proxy), value(10), 'success after error')
    this.store.set(value(0))
    await wait()
    assert.deepStrictEqual(await read(proxy), FALLBACK, 'later error')
  }

  async asyncTestSync() {
    const proxy = this.#builder(new ProxyStoreBuilder(), failOnZero).fallback(FALLBACK).build()
    await this.#assertFallbackThenRecovery(proxy, p => p.state().data())
  }

  async asyncTestAsync() {
    const proxy = await this.#builder(new AsyncProxyStoreBuilder(), asyncFailOnZero).fallback(FALLBACK).build()
    await this.#assertFallbackThenRecovery(proxy, p => p.state().data())
  }

  async asyncTestAsyncWithSyncThrow() {
    const proxy = await this.#builder(new AsyncProxyStoreBuilder(), failOnZero).fallback(FALLBACK).build()
    assert.deepStrictEqual(proxy.state().data(), FALLBACK)
  }

  async asyncTestAsyncInitialValue() {
    const proxy = await this.#builder(new AsyncProxyStoreBuilder(), asyncFailOnZero)
      .asyncInitialValue()
      .fallback(FALLBACK)
      .build()
    await wait()
    assert.deepStrictEqual(proxy.state().data(), FALLBACK)
  }

  async asyncTestAsyncInitialValueWithSyncThrow() {
    const proxy = await this.#builder(new AsyncProxyStoreBuilder(), failOnZero)
      .asyncInitialValue()
      .fallback(FALLBACK)
      .build()
    await wait()
    assert.deepStrictEqual(proxy.state().data(), FALLBACK)
  }

  async asyncTestOnDemand() {
    const proxy = this.#builder(new OnDemandProxyStoreBuilder(), failOnZero).fallback(FALLBACK).build()
    await this.#assertFallbackThenRecovery(proxy, p => p.state().data())
  }

  async asyncTestOnDemandAsync() {
    const proxy = await this.#builder(new OnDemandAsyncProxyStoreBuilder(), asyncFailOnZero)
      .fallback(FALLBACK)
      .build()
    await this.#assertFallbackThenRecovery(proxy, async p => (await p.asyncState()).data())
  }

  async asyncTestFailureLogGivesTheStoreId() {
    const proxy = this.#builder(new ProxyStoreBuilder(), failOnZero).fallback(FALLBACK).build()
    await wait()

    const failures = logs.filter(message => message.includes('mapping failed'))
    assert.ok(failures.length > 0, 'the failure should be logged')
    assert.ok(failures.some(message => message.includes(proxy.ID())), failures.join('\n'))
  }

  async asyncTestFallbackOfWrongTypeFailsAtBuild() {
    const builder = type => this.#builder(type, failOnZero).fallback('not a FakeValueObject')

    assert.throws(() => builder(new ProxyStoreBuilder()).build(), /fallback.*FakeValueObject/)
    assert.throws(() => builder(new OnDemandProxyStoreBuilder()).build(), /fallback.*FakeValueObject/)
    await assert.rejects(builder(new AsyncProxyStoreBuilder()).build(), /fallback.*FakeValueObject/)
    await assert.rejects(builder(new OnDemandAsyncProxyStoreBuilder()).build(), /fallback.*FakeValueObject/)
  }

  async asyncTestWithoutFallbackBuildStillFails() {
    assert.throws(() => this.#builder(new ProxyStoreBuilder(), failOnZero).build(), /evaluation error/)
    await assert.rejects(this.#builder(new AsyncProxyStoreBuilder(), asyncFailOnZero).build(), /evaluation error/)
  }
}

runTest(TestProxyStoreFallback)
