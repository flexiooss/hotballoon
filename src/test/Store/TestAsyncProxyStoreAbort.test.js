/* global runTest */
import {TestCase} from '@flexio-oss/code-altimeter-js'
import {InMemoryStoreBuilder} from '../../js/Store/InMemoryStoreBuilder.js'
import {AsyncProxyStoreBuilder} from '../../js/Store/AsyncProxyStoreBuilder.js'
import {FakeValueObject, FakeValueObjectBuilder} from '../FakeValueObject.js'

const assert = require('assert')

const value = a => new FakeValueObjectBuilder().a(a).build()
const FALLBACK = value(-1)
const wait = () => new Promise(resolve => setTimeout(resolve, 50))

export class TestAsyncProxyStoreAbort extends TestCase {
  /**
   * Builds a proxy store (value 0), then starts a run A, aborted by a run B. Both runs are still pending.
   */
  async #twoRuns(fallback = FALLBACK) {
    const store = new InMemoryStoreBuilder().type(FakeValueObject).initialData(value(0)).build()
    const runs = []
    const proxy = await new AsyncProxyStoreBuilder()
      .type(FakeValueObject)
      .store(store)
      .fallback(fallback)
      .mapper((data, proxyStore) => {
        if (data.a() === 0) return Promise.resolve(value(0))
        return new Promise((resolve, reject) => runs.push({resolve, reject, proxyStore}))
      })
      .build()

    store.set(value(1))
    await wait()
    store.set(value(2))
    await wait()
    assert.strictEqual(runs.length, 2, 'two runs should be pending')

    return {proxy, a: runs[0], b: runs[1]}
  }

  async asyncTestAbortDoesNotChangeTheStore() {
    const {proxy} = await this.#twoRuns()

    assert.deepStrictEqual(proxy.state().data(), value(0))
  }

  async asyncTestOldResultNeverApplies() {
    const {proxy, a, b} = await this.#twoRuns()

    b.resolve(value(20))
    await wait()
    a.resolve(value(10))
    await wait()

    assert.deepStrictEqual(proxy.state().data(), value(20))
  }

  async asyncTestOldErrorNeverApplies() {
    const {proxy, a, b} = await this.#twoRuns()

    b.resolve(value(20))
    await wait()
    a.reject(new Error('old evaluation error'))
    await wait()

    assert.deepStrictEqual(proxy.state().data(), value(20))
  }

  async asyncTestOldResultNeverAppliesWithoutFallback() {
    const {proxy, a, b} = await this.#twoRuns(null)

    b.resolve(value(20))
    await wait()
    a.resolve(value(10))
    await wait()

    assert.deepStrictEqual(proxy.state().data(), value(20))
  }

  async asyncTestOldShouldNotUpdateDoesNotBlockTheNewValue() {
    const {proxy, a, b} = await this.#twoRuns()

    a.proxyStore.shouldNotUpdate()
    a.resolve(value(10))
    await wait()
    b.resolve(value(20))
    await wait()

    assert.deepStrictEqual(proxy.state().data(), value(20))
  }
}

runTest(TestAsyncProxyStoreAbort)
