/* global runTest */
import '../../generated/io/package'
import {TestCase} from '@flexio-oss/code-altimeter-js'
import {HyperFlex} from '../js/HyperFlex'
import {HyperFlexParams} from '../js/HyperFlexParams'
import {AttributeHandler, KEY_ROOT} from '../js/AttributeHandler'
import '@flexio-oss/js-commons-bundle/flex-types/index.js'

const assert = require('assert')

export class TestHyperFlex extends TestCase {
  testQuerySelector() {
    const hyperFlex = new HyperFlex('div#monId.maClass', new HyperFlexParams())

    assert.strictEqual(hyperFlex.querySelector(), 'div#monId.maClass')
    assert.strictEqual(hyperFlex.element(), null, 'no element before createHtmlElement')
  }

  testParseQuerySelector() {
    const hyperFlex = new HyperFlex('div#monId.maClass', new HyperFlexParams())

    assert.deepStrictEqual(
      hyperFlex._parseQuerySelector('section#main-id.first.second'),
      {tag: 'section', id: 'main-id', classList: ['first', 'second']}
    )
    assert.deepStrictEqual(hyperFlex._parseQuerySelector('span'), {tag: 'span', id: '', classList: []})
    assert.throws(() => hyperFlex._parseQuerySelector('#noTag'), 'a query selector without tag is rejected')
  }

  testRejectsInvalidArguments() {
    assert.throws(() => new HyperFlex(42, new HyperFlexParams()), 'query selector must be a string')
    assert.throws(() => new HyperFlex('div', {}), 'params must be a HyperFlexParams')
  }

  testAttributeHandler() {
    const node = {'nodeType': 3}
    const handler = new AttributeHandler(node)

    assert.deepStrictEqual(handler.getAttributes(), {})
    handler.setAttribute('key', 'value')
    assert.strictEqual(node[KEY_ROOT].key, 'value', 'attributes are stored on the node')
    assert.strictEqual(AttributeHandler.select(node).getAttributes().key, 'value', 'existing attributes are kept')

    handler.replaceAttributes({other: 1})
    assert.deepStrictEqual(AttributeHandler.select(node).getAttributes(), {other: 1})
  }

  testAttributeHandlerRejectsNonNode() {
    assert.throws(() => new AttributeHandler({}), 'element must be a Node')
  }
}

runTest(TestHyperFlex)
