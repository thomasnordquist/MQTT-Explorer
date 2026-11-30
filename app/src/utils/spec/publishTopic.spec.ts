import { expect } from 'chai'
import { resolvePublishTopic } from '../publishTopic'
import 'mocha'

describe('resolvePublishTopic', () => {
  describe('typed topic', () => {
    it('removes trailing white space', () => {
      expect(resolvePublishTopic('home/lamp ', true, undefined)).to.eq('home/lamp')
      expect(resolvePublishTopic('home/lamp   ', true, 'kitchen/lamp')).to.eq('home/lamp')
    })

    it('removes leading white space', () => {
      expect(resolvePublishTopic('  home/lamp', true, undefined)).to.eq('home/lamp')
    })

    it('removes tabs, non-breaking spaces and full-width spaces around the topic', () => {
      expect(resolvePublishTopic('\t home/lamp \t', true, undefined)).to.eq('home/lamp')
      expect(resolvePublishTopic('\u00a0home/lamp\u00a0', true, undefined)).to.eq('home/lamp')
      expect(resolvePublishTopic('home/lamp\u3000', true, undefined)).to.eq('home/lamp')
    })

    it('keeps zero-width characters, which are not white space', () => {
      expect(resolvePublishTopic('home/lamp\u200b', true, undefined)).to.eq('home/lamp\u200b')
    })

    it('keeps white space inside the topic', () => {
      expect(resolvePublishTopic(' test 123 ', true, undefined)).to.eq('test 123')
      expect(resolvePublishTopic('home/living room/lamp', true, undefined)).to.eq('home/living room/lamp')
    })

    it('keeps leading and trailing slashes', () => {
      expect(resolvePublishTopic('/home/lamp/', true, undefined)).to.eq('/home/lamp/')
    })

    it('is trimmed even when it equals the selected topic', () => {
      // e.g. a stray 'home/lamp ' topic, created by an earlier publish, is selected in the tree
      expect(resolvePublishTopic('home/lamp ', true, 'home/lamp ')).to.eq('home/lamp')
    })

    it('publishes nothing when blank, even when a topic is selected', () => {
      expect(resolvePublishTopic('', true, 'kitchen/lamp')).to.eq(undefined)
      expect(resolvePublishTopic('   ', true, 'kitchen/lamp')).to.eq(undefined)
      expect(resolvePublishTopic(' \t ', true, undefined)).to.eq(undefined)
    })
  })

  describe('exact topic, copied from the tree selection or the publish history', () => {
    it('is kept as is, because MQTT topics may start or end with white space', () => {
      expect(resolvePublishTopic('home/lamp ', false, 'home/lamp ')).to.eq('home/lamp ')
      expect(resolvePublishTopic(' home/lamp', undefined, undefined)).to.eq(' home/lamp')
    })

    it('publishes nothing when empty', () => {
      expect(resolvePublishTopic('', false, 'kitchen/lamp')).to.eq(undefined)
    })
  })

  describe('without a manual topic', () => {
    it('uses the selected topic unchanged', () => {
      expect(resolvePublishTopic(undefined, undefined, 'kitchen/lamp')).to.eq('kitchen/lamp')
      expect(resolvePublishTopic(undefined, false, 'kitchen/lamp ')).to.eq('kitchen/lamp ')
    })

    it('publishes nothing without a selected topic', () => {
      expect(resolvePublishTopic(undefined, undefined, undefined)).to.eq(undefined)
      expect(resolvePublishTopic(undefined, undefined, '')).to.eq(undefined)
    })
  })
})
