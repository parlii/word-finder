import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WordHistory from '@/components/WordHistory';
import { getHistory, saveToHistory } from '@/lib/history';

const apple = {
  word: 'Apple',
  description: 'A round fruit with red skin',
  language: 'English',
  timestamp: 1623456789000,
  completion: '**Apple** (AP-uhl) *noun*'
};

describe('WordHistory Component', () => {
  beforeEach(() => {
    localStorage.clear();
    saveToHistory(apple);
  });

  it('displays saved items', () => {
    render(<WordHistory onSelectWord={jest.fn()} />);
    expect(screen.getByText('Apple')).toBeInTheDocument();
  });

  it('says so when there is no history', () => {
    localStorage.clear();
    render(<WordHistory onSelectWord={jest.fn()} />);
    expect(screen.getByText('No history yet')).toBeInTheDocument();
  });

  it('shows new items when refreshed', () => {
    const { rerender } = render(<WordHistory onSelectWord={jest.fn()} refreshTrigger={false} />);
    saveToHistory({ ...apple, word: 'Banana' });
    rerender(<WordHistory onSelectWord={jest.fn()} refreshTrigger={true} />);
    expect(screen.getByText('Banana')).toBeInTheDocument();
    expect(screen.getByText('Apple')).toBeInTheDocument();
  });

  it('clears history', async () => {
    render(<WordHistory onSelectWord={jest.fn()} />);
    await userEvent.setup().click(screen.getByText('Clear'));
    expect(screen.getByText('No history yet')).toBeInTheDocument();
    expect(getHistory()).toEqual([]);
  });

  it.each([true, false])('restores the lookup when an item is clicked (modal: %s)', async (isModal) => {
    const onSelectWord = jest.fn();
    const onClose = jest.fn();
    render(<WordHistory onSelectWord={onSelectWord} isModal={isModal} onClose={onClose} />);

    await userEvent.setup().click(screen.getByText('Apple'));

    expect(onSelectWord).toHaveBeenCalledWith(apple.description, apple.language, apple.completion);
    expect(onClose).toHaveBeenCalledTimes(isModal ? 1 : 0);
  });

  it('has a close button only as a modal', async () => {
    const onClose = jest.fn();
    const { rerender } = render(<WordHistory onSelectWord={jest.fn()} />);
    expect(screen.queryByText('Close')).not.toBeInTheDocument();

    rerender(<WordHistory onSelectWord={jest.fn()} isModal onClose={onClose} />);
    await userEvent.setup().click(screen.getByText('Close'));
    expect(onClose).toHaveBeenCalled();
  });
});
