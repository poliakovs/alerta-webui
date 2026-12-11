import api from '@/services/api'
import AlertsApi from '@/services/api/alert.service'

jest.mock('@/services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn()
  }
}))

describe('alert API service', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('loads every page returned by the Alerta 9.1 environments endpoint', async () => {
    ;(api.get as jest.Mock)
      .mockResolvedValueOnce({
        environments: [{environment: 'Development', count: 2}],
        more: true,
        page: 1,
        pages: 2,
        total: 2
      })
      .mockResolvedValueOnce({
        environments: [{environment: 'Production', count: 3}],
        more: false,
        page: 2,
        pages: 2,
        total: 2
      })

    const response = await AlertsApi.getEnvironments(new URLSearchParams('status=open'))

    expect(response.environments).toEqual([
      {environment: 'Development', count: 2},
      {environment: 'Production', count: 3}
    ])
    expect(api.get).toHaveBeenCalledTimes(2)
    expect((api.get as jest.Mock).mock.calls[0][1].params.get('page')).toBe('1')
    expect((api.get as jest.Mock).mock.calls[1][1].params.get('page')).toBe('2')
    expect((api.get as jest.Mock).mock.calls[0][1].params.get('status')).toBe('open')
  })

  it('remains compatible with non-paginated environment responses', async () => {
    ;(api.get as jest.Mock).mockResolvedValue({
      environments: [{environment: 'Production', count: 1}]
    })

    const response = await AlertsApi.getEnvironments({})

    expect(response.environments).toEqual([{environment: 'Production', count: 1}])
    expect(api.get).toHaveBeenCalledTimes(1)
  })
})
