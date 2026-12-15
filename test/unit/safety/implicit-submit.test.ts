/**
 * Enter in a single-line form field submits the form (HTML implicit
 * submission). Before this was classified, an agent refused on the submit
 * button could press Enter in the last field and get the same effect as
 * an `input` action, past the approval gate.
 */
import { describe, expect, it } from 'vitest';
import { classifyAction, submitsImplicitly } from '../../../src/safety/classify.js';
import { computeElementFacts } from '../../../src/safety/element-facts.js';

const field = { role: 'textbox', inputType: 'email', inForm: true, formMethod: 'POST' };

describe('implicit form submission', () => {
  it('classifies Enter in a single-line field inside a form as a submit', () => {
    expect(classifyAction({ kind: 'press', value: 'Enter', ...field })).toBe('submit');
    expect(classifyAction({ kind: 'press', value: 'NumpadEnter', ...field })).toBe('submit');
    expect(classifyAction({ kind: 'press', value: 'Shift+Enter', ...field })).toBe('submit');
  });

  it('classifies typing a line break into a single-line field as a submit', () => {
    expect(classifyAction({ kind: 'type', value: 'ada@example.test\n', ...field })).toBe('submit');
  });

  it('assumes a POST form when the form method is not known', () => {
    expect(classifyAction({ kind: 'press', value: 'Enter', role: 'textbox', inForm: true })).toBe(
      'submit',
    );
  });

  it('treats Enter in a GET form as navigation, as a submit button there is', () => {
    expect(classifyAction({ kind: 'press', value: 'Enter', ...field, formMethod: 'GET' })).toBe(
      'navigate',
    );
  });

  it('leaves Enter in a textarea, other keys, fill, and fields outside a form as input', () => {
    expect(classifyAction({ kind: 'press', value: 'Enter', ...field, multiline: true })).toBe(
      'input',
    );
    expect(classifyAction({ kind: 'press', value: 'Tab', ...field })).toBe('input');
    expect(classifyAction({ kind: 'fill', value: 'a\nb', ...field })).toBe('input');
    expect(classifyAction({ kind: 'press', value: 'Enter', ...field, inForm: false })).toBe(
      'input',
    );
    expect(submitsImplicitly({ kind: 'press', ...field })).toBe(false);
  });

  it('marks a textarea and a contenteditable element as multiline', () => {
    expect(computeElementFacts({ tag: 'textarea', inForm: true }).multiline).toBe(true);
    expect(computeElementFacts({ tag: 'div', contentEditable: true }).multiline).toBe(true);
    expect(computeElementFacts({ tag: 'input', type: 'email' }).multiline).toBeUndefined();
  });
});
