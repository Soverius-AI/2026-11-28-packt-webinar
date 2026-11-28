import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormField, form, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-plain-chat',
  imports: [FormField],
  template: `
    <aside aria-labelledby="chat-title">
      <h2 id="chat-title">Factory assistant</h2>
      <form (submit)="$event.preventDefault(); send()" [attr.aria-busy]="busy()">
        <label for="question">Your question</label>
        <textarea
          id="question"
          rows="3"
          [formField]="questionForm.text"
          [readOnly]="busy()"
        ></textarea>
        <button
          type="submit"
          [disabled]="busy() || questionForm().invalid() || !question().text.trim()"
        >
          {{ busy() ? 'Sending…' : 'Send' }}
        </button>
      </form>
      <div class="reply" role="status">
        @if (message(); as reply) {
          <h3>Model reply</h3>
          <p>{{ reply }}</p>
        }
      </div>
      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      }
    </aside>
  `,
  styles: `
    :host {
      position: sticky;
      top: 24px;
      display: block;
      align-self: start;
      min-width: 0;
      margin: -22px -22px -22px 0;
      padding: 22px;
      border-left: 1px solid var(--so-border);
      background: var(--so-surface-soft);
    }

    h2 {
      margin: 0 0 20px;
      font-size: 1.45rem;
    }

    form {
      display: grid;
      justify-items: start;
      gap: 8px;
    }

    label {
      font-weight: 600;
    }

    textarea {
      box-sizing: border-box;
      width: 100%;
      resize: vertical;
      padding: 10px;
      border: 1px solid var(--so-control-border);
      border-radius: 8px;
      background: var(--so-surface);
      color: var(--so-text);
      font: inherit;
    }

    button {
      padding: 8px 15px;
      border: 0;
      border-radius: 8px;
      background: var(--so-brand);
      color: var(--so-on-brand);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }

    button:disabled {
      opacity: 0.65;
      cursor: default;
    }

    :is(textarea, button):focus-visible {
      outline: 2px solid var(--so-brand);
      outline-offset: 3px;
    }

    .reply:not(:empty) {
      margin-top: 18px;
      padding: 12px;
      border: 1px solid var(--so-border);
      border-radius: 8px;
      background: var(--so-surface);
    }

    .reply h3 {
      margin: 0 0 6px;
      font-size: 0.82rem;
      color: var(--so-text-muted);
    }

    .reply p {
      margin: 0;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      line-height: 1.55;
    }

    .error {
      color: #9c2633;
    }

    @media (max-width: 1100px) {
      :host {
        position: static;
        order: -1;
        margin: 0;
        border: 1px solid var(--so-border);
        border-radius: 12px;
      }
    }
  `,
})
export class PlainChat {
  private readonly http = inject(HttpClient);
  protected readonly question = signal({ text: '' });
  protected readonly questionForm = form(this.question, (path) => {
    required(path.text);
    maxLength(path.text, 4000);
  });
  protected readonly busy = signal(false);
  protected readonly message = signal('');
  protected readonly error = signal('');

  protected async send(): Promise<void> {
    const question = this.question().text.trim();
    if (!question || this.busy() || this.questionForm().invalid()) return;

    this.busy.set(true);
    this.message.set('');
    this.error.set('');
    try {
      const { message } = await firstValueFrom(
        this.http.post<{ message: string }>('/api/chat', { question }),
      );
      this.message.set(message);
    } catch {
      this.error.set('Could not get a reply. Try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
