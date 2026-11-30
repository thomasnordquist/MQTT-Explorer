import { expect } from 'chai'
import 'mocha'
import { rendererEvents } from '../../../../events/EventSystem/EventBus'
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
    const originalEmit = rendererEvents.emit
    let sentTopics: Array<string | undefined>

    beforeEach(() => {
      sentTopics = []
      // Outside of browser mode, the app's lazy event bus (app/src/eventBus.ts)
      // resolves to this Electron IPC instance
      rendererEvents.emit = (_event: any, message: any) => {
        sentTopics.push(message.topic)
      }
    })

    afterEach(() => {
      rendererEvents.emit = originalEmit
    })

    function publishWith(manualTopic: string | undefined, manualTopicTyped: boolean, selectedTopicPath?: string) {
      const state = {
        publish: { manualTopic, manualTopicTyped, payload: 'on', retain: false, qos: 0, editorMode: 'text' },
        tree: {
          get: (key: string) => {
            if (key !== 'selectedTopic' || selectedTopicPath === undefined) {
              return undefined
            }
            return { path: () => selectedTopicPath }
          },
        },
      }
      publish('connection')(
        () => undefined as any,
        () => state as any
      )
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
