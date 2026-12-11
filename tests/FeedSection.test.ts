import { describe, expect, it } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import FeedSection from '~/components/FeedSection.vue'
import { createRadarApi } from '~/services/radar-api'

describe('FeedSection', () => {
  it('troca de aba, filtra e carrega mais', async () => {
    const initial = await createRadarApi('', async () => ({}) as never).feed()
    const wrapper = await mountSuspended(FeedSection, { props: { initial } })

    expect(wrapper.findAll('article')).toHaveLength(6)
    expect(wrapper.find('button.more').exists()).toBe(true)

    await wrapper.find('#tab-VIDEO').trigger('click')
    await flushPromises()
    const badges = wrapper.findAll('.badge').map((b) => b.text())
    expect(badges.length).toBeGreaterThan(0)
    expect(badges.every((b) => b === 'Vídeo')).toBe(true)
    expect(wrapper.find('#tab-VIDEO').attributes('aria-selected')).toBe('true')

    await wrapper.find('#tab-ALL').trigger('click')
    await flushPromises()
    await wrapper.find('button.more').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('article')).toHaveLength(10)
    expect(wrapper.find('button.more').exists()).toBe(false)
  })
})
