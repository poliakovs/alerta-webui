<template>
  <v-card
    class="alert-detail"
    flat
  >
    <v-card
      tile
      flat
    >
      <v-toolbar
        :color="isDark ? '#616161' : '#eeeeee'"
        density="compact"
        elevation="4"
      >
        <v-btn
          icon
          variant="text"
          @click="dialog = false"
        >
          <v-icon>arrow_back</v-icon>
        </v-btn>

        <!-- buttons that can be disabled sit in a span so their tooltip still shows -->
        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <span v-bind="props">
              <v-btn
                :disabled="!isAcked(item.status) && !isClosed(item.status)"
                icon
                variant="text"
                class="btn--plain px-1 mx-0"
                @click="takeAction(item.id, 'open')"
              >
                <v-icon size="20px">
                  refresh
                </v-icon>
              </v-btn>
            </span>
          </template>
          <span>{{ $t('Open') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-show="!isWatched(item.tags)"
              v-bind="props"
              icon
              variant="text"
              class="btn--plain px-1 mx-0"
              @click="watchAlert(item.id)"
            >
              <v-icon size="20px">
                visibility
              </v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Watch') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-show="isWatched(item.tags)"
              v-bind="props"
              icon
              variant="text"
              class="btn--plain px-1 mx-0"
              @click="unwatchAlert(item.id)"
            >
              <v-icon size="20px">
                visibility_off
              </v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Unwatch') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <span
              v-show="!isAcked(item.status)"
              v-bind="props"
            >
              <v-btn
                :disabled="!isOpen(item.status)"
                icon
                variant="text"
                class="btn--plain px-1 mx-0"
                @click="ackAlert(item.id)"
              >
                <v-icon size="20px">
                  check
                </v-icon>
              </v-btn>
            </span>
          </template>
          <span>{{ $t('Ack') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-show="isAcked(item.status)"
              v-bind="props"
              icon
              variant="text"
              class="btn--plain px-1 mx-0"
              @click="takeAction(item.id, 'unack')"
            >
              <v-icon size="20px">
                undo
              </v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Unack') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <span
              v-show="!isShelved(item.status)"
              v-bind="props"
            >
              <v-btn
                :disabled="!isOpen(item.status) && !isAcked(item.status)"
                icon
                variant="text"
                class="btn--plain px-1 mx-0"
                @click="shelveAlert(item.id)"
              >
                <v-icon size="20px">
                  schedule
                </v-icon>
              </v-btn>
            </span>
          </template>
          <span>{{ $t('Shelve') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-show="isShelved(item.status)"
              v-bind="props"
              icon
              variant="text"
              class="btn--plain px-1 mx-0"
              @click="takeAction(item.id, 'unshelve')"
            >
              <v-icon size="20px">
                restore
              </v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Unshelve') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <span v-bind="props">
              <v-btn
                :disabled="isClosed(item.status)"
                icon
                variant="text"
                class="btn--plain px-1 mx-0"
                @click="takeAction(item.id, 'close')"
              >
                <v-icon size="20px">
                  highlight_off
                </v-icon>
              </v-btn>
            </span>
          </template>
          <span>{{ $t('Close') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
              class="btn--plain px-1 mx-0"
              @click="deleteAlert(item.id)"
            >
              <v-icon size="20px">
                delete
              </v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Delete') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
              class="btn--plain px-1 mx-0"
              @click="clipboardCopy(item)"
            >
              <v-icon size="20px">
                content_copy
              </v-icon>
            </v-btn>
          </template>
          <span>{{ copyIconText }}</span>
        </v-tooltip>

        <v-menu
          location="top end"
          origin="top end"
        >
          <template #activator="{ props: menuProps }">
            <v-tooltip location="bottom">
              <template #activator="{ props: tooltipProps }">
                <v-btn
                  v-bind="mergeProps(menuProps, tooltipProps)"
                  icon
                  variant="text"
                  class="btn--plain px-1 mx-0"
                >
                  <v-icon>more_vert</v-icon>
                </v-btn>
              </template>
              <span>{{ $t('More') }}</span>
            </v-tooltip>
          </template>

          <v-list>
            <v-list-subheader>Actions</v-list-subheader>
            <v-divider />
            <v-list-item
              v-for="(action, i) in actions"
              :key="i"
              @click="takeAction(item.id, action)"
            >
              <v-list-item-title>{{ $filters.splitCaps(action) }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </v-toolbar>

      <v-card
        flat
      >
        <v-tabs
          v-model="active"
          grow
        >
          <v-tab value="details">
            <v-icon>info</v-icon>&nbsp;{{ $t('Details') }}
          </v-tab>
          <v-tab value="history">
            <v-icon>history</v-icon>&nbsp;{{ $t('History') }}
          </v-tab>
          <v-tab value="data">
            <v-icon>assessment</v-icon>&nbsp;{{ $t('Data') }}
          </v-tab>
        </v-tabs>

        <v-tabs-window v-model="active">
          <v-tabs-window-item
            value="details"
            :transition="false"
            :reverse-transition="false"
          >
            <v-card
              flat
            >
              <v-alert
                v-for="note in notes"
                :key="note.id"
                closable
                close-icon="cancel"
                type="info"
                class="ma-1"
                @click:close="deleteNote(item.id, note.id)"
              >
                <b>{{ note.user || 'Anonymous' }}</b> {{ $t('addedNoteOn') }}
                <span v-if="note.updateTime">
                  <b><date-time
                    :value="note.updateTime"
                    format="longDate"
                  /></b> ({{ $filters.timeago(note.updateTime) }})<br>
                </span>
                <span v-else>
                  <b><date-time
                    :value="note.createTime"
                    format="longDate"
                  /></b> ({{ $filters.timeago(note.createTime) }})<br>
                </span>
                <i>{{ note.text }}</i>
              </v-alert>

              <!-- DEPRECATED -->
              <v-alert
                v-for="note in historyNotes"
                :key="note.index"
                type="info"
                class="ma-1"
              >
                <b>{{ note.user || 'Anonymous' }}</b> {{ $t('addedNoteOn') }}
                <b><date-time
                  v-if="note.updateTime"
                  :value="note.updateTime"
                  format="longDate"
                /></b> ({{ $filters.timeago(note.updateTime) }})<br>
                <i>{{ note.text }}</i>
              </v-alert>
              <!-- DEPRECATED -->

              <v-card-text>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('AlertId') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span class="console-text">{{ item.id }}</span>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('LastReceiveAlertId') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span class="console-text">{{ item.lastReceiveId }}</span>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('CreateTime') }}
                  </v-col>
                  <v-col
                    cols="9"
                    class="text-left"
                  >
                    <date-time
                      v-if="item.createTime"
                      :value="item.createTime"
                      format="longDate"
                    />
                    ({{ $filters.timeago(item.createTime) }})
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('ReceiveTime') }}
                  </v-col>
                  <v-col
                    cols="9"
                    class="text-left"
                  >
                    <date-time
                      v-if="item.receiveTime"
                      :value="item.receiveTime"
                      format="longDate"
                    />
                    ({{ $filters.timeago(item.receiveTime) }})
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('LastReceiveTime') }}
                  </v-col>
                  <v-col
                    cols="9"
                    class="text-left"
                  >
                    <date-time
                      v-if="item.lastReceiveTime"
                      :value="item.lastReceiveTime"
                      format="longDate"
                    />
                    ({{ $filters.timeago(item.lastReceiveTime) }})
                  </v-col>
                </v-row>
                <v-row
                  v-if="$config.customer_views"
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Customer') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <div
                      class="clickable"
                      @click="queryBy('customer', item.customer)"
                    >
                      {{ item.customer }}
                    </div>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Service') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span
                      v-for="service in item.service"
                      :key="service"
                      @click="queryBy('service', service)"
                    >
                      <span class="clickable">{{ service }}</span>&nbsp;
                    </span>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Environment') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <div
                      class="clickable"
                      @click="queryBy('environment', item.environment)"
                    >
                      {{ item.environment }}
                    </div>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Resource') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <div
                      class="clickable"
                      @click="queryBy('resource', item.resource)"
                    >
                      {{ item.resource }}
                    </div>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Event') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <div
                      class="clickable"
                      @click="queryBy('event', item.event)"
                    >
                      {{ item.event }}
                    </div>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Correlate') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span
                      v-for="event in item.correlate"
                      :key="event"
                      @click="queryBy('event', event)"
                    >
                      <span class="clickable">{{ event }}</span>&nbsp;
                    </span>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Group') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <div
                      class="clickable"
                      @click="queryBy('group', item.group)"
                    >
                      {{ item.group }}
                    </div>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Severity') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span :class="['label', 'label-' + item.previousSeverity]">
                      {{ $filters.capitalize(item.previousSeverity) }}
                    </span>&nbsp;&rarr;&nbsp;
                    <span :class="['label', 'label-' + item.severity]">
                      {{ $filters.capitalize(item.severity) }}
                    </span>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Status') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span class="label">
                      {{ $filters.capitalize(item.status) }}
                    </span>
                    <span
                      v-if="statusNote && statusNote.user"
                    >&nbsp;{{ $t('by') }} <b>{{ statusNote.user }}</b> ({{ $filters.timeago(statusNote.updateTime) }})
                    </span>
                  </v-col>
                </v-row>
                <v-row
                  v-if="statusNote && statusNote.user && statusNote.text"
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  />
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <v-icon size="small">
                      error_outline
                    </v-icon>
                    <i>&nbsp;{{ statusNote.text }}</i>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Value') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    {{ item.value }}
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Text') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span v-html="item.text" />
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('TrendIndication') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span class="label">
                      {{ $filters.splitCaps(item.trendIndication) }}
                    </span>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Timeout') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    {{ item.timeout }}
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Type') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span class="label">
                      {{ $filters.splitCaps(item.type) }}
                    </span>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('DuplicateCount') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    {{ item.duplicateCount }}
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Repeat') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <span class="label">
                      {{ $filters.capitalize(item.repeat) }}
                    </span>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Origin') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <div
                      class="clickable"
                      @click="queryBy('origin', item.origin)"
                    >
                      {{ item.origin }}
                    </div>
                  </v-col>
                </v-row>
                <v-row
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $t('Tags') }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <v-chip
                      v-for="tag in item.tags"
                      :key="tag"
                      :label="true"
                      size="small"
                      @click="queryBy('tags', tag)"
                    >
                      <v-icon
                        start
                        size="20"
                      >
                        label
                      </v-icon>{{ tag }}
                    </v-chip>
                  </v-col>
                </v-row>
                <v-row
                  v-for="(value, attr) in item.attributes"
                  :key="attr"
                  no-gutters
                  class="ma-1"
                >
                  <v-col
                    cols="3"
                    class="text-left text-grey"
                  >
                    {{ $filters.splitCaps(attr) }}
                  </v-col>
                  <v-col
                    cols="6"
                    class="text-left"
                  >
                    <div
                      v-if="typeof value === 'object'"
                    >
                      <span
                        v-for="v in value"
                        :key="v"
                        @click="queryBy(`_.${attr}`, v)"
                      >
                        <span class="clickable">{{ v }}</span>&nbsp;
                      </span>
                    </div>
                    <div
                      v-else-if="typeof value === 'string' && (value.includes('http://') || value.includes('https://'))"
                      class="link-text"
                      v-html="value"
                    />
                    <div
                      v-else
                      class="clickable"
                      @click="queryBy(`_.${attr}`, value)"
                    >
                      {{ value }}
                    </div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-tabs-window-item>

          <v-tabs-window-item
            value="history"
            :transition="false"
            :reverse-transition="false"
          >
            <div class="tab-item-wrapper">
              <v-data-table
                v-model:items-per-page="itemsPerPage"
                v-model:sort-by="sortBy"
                :headers="headersByScreenSize"
                :items="history"
                :items-per-page-options="rowsPerPageItems"
                item-value="index"
              >
                <template #item="{ item: entry }">
                  <tr>
                    <td class="hidden-sm-and-down">
                      <span class="console-text">{{ $filters.shortId(entry.id) }}</span>
                    </td>
                    <td
                      class="hidden-sm-and-down text-no-wrap"
                    >
                      <date-time
                        :value="entry.updateTime"
                        format="mediumDate"
                      />
                    </td>
                    <td
                      class="hidden-md-and-up text-no-wrap"
                    >
                      <date-time
                        :value="entry.updateTime"
                        format="shortTime"
                      />
                    </td>
                    <td class="hidden-sm-and-down">
                      <span :class="['label', 'label-' + entry.severity]">
                        {{ $filters.capitalize(entry.severity) }}
                      </span>
                    </td>
                    <td class="hidden-sm-and-down">
                      <span class="label">
                        {{ $filters.capitalize(entry.status) }}
                      </span>
                    </td>
                    <td class="hidden-sm-and-down">
                      {{ $filters.hhmmss(entry.timeout) }}
                    </td>
                    <td>
                      <span class="label">
                        {{ $filters.splitCaps(entry.type || 'unknown') }}
                      </span>
                    </td>
                    <td class="hidden-sm-and-down">
                      {{ entry.event }}
                    </td>
                    <td class="hidden-sm-and-down">
                      {{ entry.value }}
                    </td>
                    <td>
                      {{ entry.user }}
                    </td>
                    <td>
                      {{ entry.text }}
                    </td>
                  </tr>
                </template>
              </v-data-table>
            </div>
          </v-tabs-window-item>

          <v-tabs-window-item
            value="data"
            :transition="false"
            :reverse-transition="false"
          >
            <v-card
              :color="isDark ? 'grey-darken-1' : 'grey-lighten-3'"
              class="mx-1"
              style="overflow-x: auto;"
              flat
            >
              <v-card-text>
                <span class="console-text">{{ item.rawData || 'no raw data' }}</span>
              </v-card-text>
            </v-card>
          </v-tabs-window-item>
        </v-tabs-window>
      </v-card>

      <alert-actions
        v-if="item.id"
        :id="item.id"
        :status="item.status"
        :is-watched="isWatched(item.tags)"
        @take-action="takeAction"
        @ack-alert="ackAlert"
        @shelve-alert="shelveAlert"
        @watch-alert="watchAlert"
        @unwatch-alert="unwatchAlert"
        @add-note="addNote"
        @delete-alert="deleteAlert"
      />
    </v-card>
  </v-card>
</template>

<script>
import { mergeProps } from 'vue'
import debounce from 'lodash/debounce'
import DateTime from './lib/DateTime.vue'
import AlertActions from '@/components/AlertActions.vue'
import i18n from '@/plugins/i18n'
import nunjucks from 'nunjucks'

export default {
  components: {
    DateTime,
    AlertActions
  },
  props: {
    id: {
      type: String,
      required: true
    }
  },
  emits: ['close'],
  data: () => ({
    dialog: true,
    sheet: false,
    active: 'details',
    itemsPerPage: 10,
    sortBy: [{ key: 'updateTime', order: 'desc' }],
    rowsPerPageItems: [5, 10, 25, 100, { value: -1, title: 'All' }],
    headers: [
      { title: i18n.t('AlertOrNoteId'), key: 'id', hide: 'smAndDown' },
      { title: i18n.t('UpdateTime'), key: 'updateTime', hide: 'smAndDown' },
      { title: i18n.t('Updated'), key: 'updateTime', hide: 'mdAndUp' },
      { title: i18n.t('Severity'), key: 'severity', hide: 'smAndDown' },
      { title: i18n.t('Status'), key: 'status', hide: 'smAndDown' },
      { title: i18n.t('Timeout'), key: 'timeout', hide: 'smAndDown' },
      { title: i18n.t('Type'), key: 'type' },
      { title: i18n.t('Event'), key: 'event', hide: 'smAndDown' },
      { title: i18n.t('Value'), key: 'value', hide: 'smAndDown' },
      { title: i18n.t('User'), key: 'user' },
      { title: i18n.t('Text'), key: 'text' }
    ],
    copyIconText: i18n.t('Copy')
  }),
  computed: {
    isDark() {
      return this.$store.getters.getPreference('isDark')
    },
    item() {
      return this.$store.state.alerts.alert
    },
    actions() {
      return this.$config.actions
    },
    history() {
      return this.item.history
        ? this.item.history.map((h, index) => ({ index: index, ...h }))
        : []
    },
    notes() {
      return this.$store.state.alerts.notes
    },
    // DEPRECATED: notes stored in alert history are deprecated and will be removed in version 8
    historyNotes() {
      return this.history
        .filter(h => h.type == 'note' && h.id == this.id)  // get notes from alert history
    },
    statusNote() {
      return this.history.filter(h => h.type != 'note' && h.status == this.item.status).pop()
    },
    headersByScreenSize() {
      return this.headers.filter(
        h => !h.hide || !this.$vuetify.display[h.hide]
      )
    },
    ackTimeout() {
      return this.$store.getters.getPreference('ackTimeout')
    },
    shelveTimeout() {
      return this.$store.getters.getPreference('shelveTimeout')
    },
    username() {
      return this.$store.getters['auth/getUsername']
    },
    refresh() {
      return this.$store.state.refresh
    }
  },
  watch: {
    dialog(val) {
      val || this.close()
    },
    refresh(val) {
      if (val) {
        this.getAlert(this.id)
        this.getNotes(this.id)
      }
    }
  },
  created() {
    this.getAlert(this.id)
    this.getNotes(this.id)
  },
  methods: {
    mergeProps,
    getAlert() {
      this.$store.dispatch('alerts/getAlert', this.id)
    },
    getNotes() {
      this.$store.dispatch('alerts/getNotes', this.id)
    },
    isOpen(status) {
      return status == 'open' || status == 'NORM' || status == 'UNACK' || status == 'RTNUN'
    },
    isWatched(tags) {
      const tag = `watch:${this.username}`
      return tags ? tags.indexOf(tag) > -1 : false
    },
    isAcked(status) {
      return status == 'ack' || status == 'ACKED'
    },
    isShelved(status) {
      return status == 'shelved' || status == 'SHLVD'
    },
    isClosed(status) {
      return status == 'closed'
    },
    deleteNote(alertId, noteId) {
      this.$store.dispatch('alerts/deleteNote', [alertId, noteId])
    },
    takeAction: debounce(function(id, action, text) {
      this.$store
        .dispatch('alerts/takeAction', [id, action, text])
        .then(() => this.getAlert(this.id))
    }, 200, {leading: true, trailing: false}),
    ackAlert: debounce(function(id, text) {
      this.$store
        .dispatch('alerts/takeAction', [id, 'ack', text, this.ackTimeout])
        .then(() => this.getAlert(this.id))
    }, 200, {leading: true, trailing: false}),
    shelveAlert: debounce(function(id, text) {
      this.$store
        .dispatch('alerts/takeAction', [id, 'shelve', text, this.shelveTimeout])
        .then(() => this.getAlert(this.id))
    }, 200, {leading: true, trailing: false}),
    watchAlert: debounce(function(id) {
      this.$store
        .dispatch('alerts/watchAlert', id)
        .then(() => this.getAlert(this.id))
    }, 200, {leading: true, trailing: false}),
    unwatchAlert: debounce(function(id) {
      this.$store
        .dispatch('alerts/unwatchAlert', id)
        .then(() => this.getAlert(this.id))
    }, 200, {leading: true, trailing: false}),
    addNote: debounce(function(id, text) {
      this.$store
        .dispatch('alerts/addNote', [id, text])
        .then(() => this.getNotes(this.id))
    }, 200, {leading: true, trailing: false}),
    deleteAlert: debounce(function(id) {
      confirm(i18n.t('ConfirmDelete')) &&
        this.$store.dispatch('alerts/deleteAlert', id)
          .then(() => this.$router.push({ name: 'alerts' }))
    }, 200, {leading: true, trailing: false}),
    queryBy(attribute, value) {
      // Vue Router 4 ignores a query string inside `path`, so pass it as `query`
      this.$router.push({ path: '/alerts', query: { q: `${attribute}:"${value}"` } })  // double-quotes (") around value mean exact match
    },
    close() {
      this.$emit('close')
    },
    clipboardCopy(item) {
      this.copyIconText = i18n.t('Copied')

      let renderedText = this.$config.clipboard_template && nunjucks.renderString(this.$config.clipboard_template, item)

      let text = JSON.stringify(item, null, 4)
      let textarea = document.createElement('textarea')

      textarea.textContent = renderedText || text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setTimeout(() => {
        this.copyIconText = i18n.t('Copy')
      }, 2000)
    }
  }
}
</script>

<style>
.alert-detail .label {
  font-size: 13px;
  font-weight: bold;
  line-height: 14px;
  color: #ffffff;
  text-shadow: 0 -1px 0 rgba(0, 0, 0, 0.25);
  white-space: nowrap;
  vertical-align: baseline;
  background-color: #999999;
}

.alert-detail .label {
  padding: 1px 4px 2px;
  -webkit-border-radius: 3px;
  -moz-border-radius: 3px;
  border-radius: 3px;
}

.alert-detail .label-critical {
  background-color: #b94a48;
}

.alert-detail .label-major {
  background-color: #f89406;
}

.alert-detail .label-minor {
  background-color: #ffd700;
}

.alert-detail .label-warning {
  background-color: #3a87ad;
}

.alert-detail .label-normal,
.alert-detail .label-cleared,
.alert-detail .label-ok,
.alert-detail .label-informational {
  background-color: #468847;
}

.alert-detail .label-inverse {
  background-color: #333333;
}

.console-text {
  font-size: 14px;
  font-family: Consolas, "Liberation Mono", Menlo, Courier, monospace;
  white-space: pre;
  line-height: 1;
}

div.clickable, span.clickable {
  cursor: pointer;
  color: #3f51b5;
  font-weight: 400;
  text-decoration: underline;
}

.v-theme--dark div.clickable, .v-theme--dark span.clickable, .v-theme--dark div.link-text a {
  color: orange;
}

div.link-text a {
  color: #3f51b5;
}

div.clickable:hover, span.clickable:hover, div.link-text a:hover {
  text-decoration: none;
}

/* tooltip wrappers of the toolbar buttons that can be disabled */
.alert-detail .v-toolbar__content > span {
  display: inline-flex;
}

/* Vuetify 1.5 look of the tabs and of the icons on light backgrounds */
.alert-detail .v-tab:not(.v-tab--selected) {
  opacity: 0.7;
}

.alert-detail .v-tab .v-icon.v-theme--light,
.alert-detail .v-card-text .v-icon.v-theme--light {
  color: rgba(0, 0, 0, 0.54);
}

/* note banners: Vuetify 1.5 alert border, icon colours and centred icons */
.alert-detail .v-alert {
  grid-template-areas: "prepend content append close";
  border-top: 4px solid rgba(0, 0, 0, 0.12);
  border-radius: 2px 2px 0 0;
}

.alert-detail .v-alert > .v-alert__content {
  padding-block: 0;
}

.alert-detail .v-alert__prepend,
.alert-detail .v-alert__close {
  align-self: center;
}

.alert-detail .v-alert__prepend .v-icon {
  width: 24px;
  height: 24px;
  color: rgba(0, 0, 0, 0.3);
}

.alert-detail .v-alert__close .v-btn {
  width: 24px;
  height: 24px;
  margin: 0;
}

.alert-detail .v-alert__close .v-icon.v-theme--light {
  color: rgba(0, 0, 0, 0.54);
}
</style>
