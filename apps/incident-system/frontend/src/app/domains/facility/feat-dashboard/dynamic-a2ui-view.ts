import { Component, computed } from '@angular/core';
import { injectAgentStore, injectCopilotKitConfig } from '@copilotkit/angular';
import { CopilotA2UICatalog, CopilotA2UISurface } from '@copilotkit/angular/a2ui';

@Component({
  selector: 'app-dynamic-a2ui-view',
  imports: [CopilotA2UISurface],
  template: `
    @if (catalog; as activeCatalog) {
      @if (operations().length) {
        <copilot-a2ui-surface [catalog]="activeCatalog" [operations]="operations()" />
      } @else {
        <p>Ask the factory assistant to show the cooling tunnel triage.</p>
      }
    }
  `,
  styles: `
    :host {
      display: block;
      padding: 18px;
      border: 1px solid var(--so-border);
      border-radius: 12px;
    }
  `,
})
export class DynamicA2UIView {
  private readonly store = injectAgentStore('default');
  private readonly configuredCatalog = injectCopilotKitConfig().a2ui?.catalog;

  protected readonly catalog =
    this.configuredCatalog instanceof CopilotA2UICatalog ? this.configuredCatalog : undefined;

  protected readonly operations = computed<readonly unknown[]>(() => {
    for (const message of [...this.store().messages()].reverse()) {
      if (message.role !== 'activity' || message.activityType !== 'a2ui-surface') continue;
      const operations = message.content['a2ui_operations'] ?? message.content['operations'];
      if (Array.isArray(operations) && operations.length) return operations;
    }
    return [];
  });
}
