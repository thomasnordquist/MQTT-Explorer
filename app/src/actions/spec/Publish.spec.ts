import { expect } from 'chai'
import 'mocha'
import type { AppState } from '../../reducers'
import { getRendererEvents } from '../../eventBus'
import { publishReducer } from '../../reducers/Publish'
import { publish, setTopic } from '../Publish'

describe('Publish actions', () => {
  describe('setTopic', () => {
    it('marks a typed topic', () => {
      const state = publishReducer(undefined, setTopic('home/lamp ', true))
      expect(state.manualTopic).to.eq('home/lamp ')
      expect(state.manualTopicTyped).to.eq(true)
    })

    it('treats a topic as exact by default, e.g. when it is copied from the tree or the history', () => {
      const state = publishReducer(undefined, setTopic('home/lamp '))
      expect(state.manualTopic).to.eq('home/lamp ')
      expect(state.manualTopicTyped).to.eq(false)
    })
  })

  describe('publish', () => {
    // The event bus behind the app's rendererEvents proxy (Electron IPC outside of browser mode)
    const eventBus = getRendererEvents()
    const originalEmit = eventBus.emit
    let sentTopics: Array<string | undefined>

    beforeEach(() => {
      sentTopics = []
      eventBus.emit = (_event: unknown, message: unknown) => {
        sentTopics.push((message as { topic?: string }).topic)
      }
    })

    afterEach(() => {
      eventBus.emit = originalEmit
    })

    function publishWith(topic: string | undefined, typed: boolean, selectedPath?: string) {
      const state = {
        publish: {
          manualTopic: topic,
          manualTopicTyped: typed,
          payload: 'on',
          retain: false,
          qos: 0,
        },
        tree: {
          get: (key: string) => {
            if (key !== 'selectedTopic' || selectedPath === undefined) {
              return undefined
            }
            return { path: () => selectedPath }
          },
        },
      }
      const dispatch = <T>(action: T) => action
      const getState = () => state as unknown as AppState
      publish('connection')(dispatch, getState)
    }

    it('sends a typed topic without the white space around it', () => {
      publishWith(' home/lamp ', true)
      expect(sentTopics).to.deep.eq(['home/lamp'])
    })

    it('trims a typed topic even when it equals the selected topic', () => {
      // e.g. a stray 'home/lamp ' topic, created by an earlier publish, is selected in the tree
      publishWith('home/lamp ', true, 'home/lamp ')
      expect(sentTopics).to.deep.eq(['home/lamp'])
    })

    it('sends an exact topic from the tree or the history unchanged', () => {
      publishWith('home/lamp ', false, 'home/lamp ')
      expect(sentTopics).to.deep.eq(['home/lamp '])
    })

    it('sends nothing for a blank typed topic, even when a topic is selected', () => {
      publishWith('   ', true, 'kitchen/lamp')
      expect(sentTopics).to.deep.eq([])
    })

    it('sends the selected topic unchanged when no topic was entered', () => {
      publishWith(undefined, false, 'kitchen/lamp ')
      expect(sentTopics).to.deep.eq(['kitchen/lamp '])
    })
  })
})
