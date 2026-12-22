import {NotOverrideException} from '@flexio-oss/js-commons-bundle/assert/index.js';
import {listenableInterface} from "./Listenable.js";


export const STORE_CHANGED = '__HB__.STORE.CHANGED'
export const STORE_REMOVED = '__HB__.STORE.REMOVED'


/**
 *
 * @class
 * @template TYPE
 * @template TYPE_BUILDER
 * @interface
 * @extends WithID
 * @implements {GenericType<TYPE>}
 * @implements {Listenable<TYPE>}
 */
export class StoreInterface extends listenableInterface(){
  /**
   * @return {(Symbol|string)}
   */
  storeId() {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @return {string}
   */
  changedEventName() {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @return {string}
   */
  removedEventName() {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @param {OrderedEventListenerConfig|function(StoreEventListenerConfigBuilder<TYPE>):OrderedEventListenerConfig} orderedEventListenerConfig
   * @return {String} token
   */
  subscribe(orderedEventListenerConfig) {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @param {String} event
   * @param {String} token
   */
  unSubscribe(event, token) {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @param {(string|Symbol)} token
   */
  stopListenChanged(token) {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @param {OrderedEventListenerConfig|function(StoreEventListenerConfigBuilder<TYPE>):OrderedEventListenerConfig} orderedEventListenerConfig
   * @return {ListenedStore}
   */
  listenRemoved(orderedEventListenerConfig) {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @param {(string|Symbol)} token
   */
  stopListenRemoved(token) {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @returns {StoreState<TYPE>|Promise<StoreState<TYPE>>} state frozen
   */
  state() {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @returns {Promise<StoreState<TYPE>>}
   */
  async asyncState() {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   * @return {TYPE.}
   */
  __type__() {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

  /**
   *
   * @param {Class} constructor
   * @return {boolean}
   */
  isTypeOf(constructor) {
    throw NotOverrideException.FROM_INTERFACE('StoreInterface')
  }

}
