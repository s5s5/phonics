import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach,beforeEach, describe, expect, it, vi } from "vitest";

import { Game } from "@/app/components/Game";
import type { Phonics } from "@/app/constants";
import { useGameStore } from "@/app/store/gameStore";

vi.mock("framer-motion", () => ({
  motion: {
    div: ({
      children,
      // Strip `animate` so it is not forwarded to the DOM
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      animate,
      ...props
    }: React.HTMLAttributes<HTMLDivElement> & { animate?: unknown }) => (
      <div {...props}>{children}</div>
    ),
    h3: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h3 {...props}>{children}</h3>
    ),
    button: ({
      children,
      onClick,
      ...props
    }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
      <button onClick={onClick} {...props}>
        {children}
      </button>
    ),
  },
}));

vi.mock("react-hydration-provider", () => ({
  Client: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/app/components/Line", () => ({
  Line: () => <div data-testid="line" />,
}));

vi.mock("@/app/components/GraphemeCard", () => ({
  GraphemeCard: ({
    grapheme,
    onClick,
    selected,
  }: {
    grapheme: string;
    onClick: () => void;
    selected?: boolean;
  }) => (
    <button
      data-testid={`grapheme-${grapheme}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      {grapheme}
    </button>
  ),
}));

vi.mock("@/app/components/WordCard", () => ({
  WordCard: ({
    word,
    grapheme,
    onClick,
    selected,
  }: {
    word: string;
    grapheme: string;
    onClick: () => void;
    selected?: boolean;
  }) => (
    <button
      data-testid={`word-${word}`}
      data-grapheme={grapheme}
      aria-pressed={selected}
      onClick={onClick}
    >
      {word}
    </button>
  ),
  splitWord: vi.fn((word: string) => [{ word, highLight: false }]),
}));

const initialState = {
  selectedWord: undefined,
  selectedGrapheme: undefined,
  selectedWordGroup: undefined,
  selectedGraphemeGroup: undefined,
  wordGroupIndex: [0, 0, 0, 0],
  graphemeGroupIndex: [0, 0, 0, 0],
  resetCount: 0,
};

// 4 items; with Math.random mocked to 0 each lands in its own column (totalCount=4)
const mockPhonics: Phonics[] = [
  {
    phoneme: "æ",
    grapheme: "a",
    graphemeType: "Alphabet",
    words: [{ rank: 1, word: "apple" }],
  },
  {
    phoneme: "b",
    grapheme: "b",
    graphemeType: "Alphabet",
    words: [{ rank: 1, word: "ball" }],
  },
  {
    phoneme: "k",
    grapheme: "c",
    graphemeType: "Alphabet",
    words: [{ rank: 1, word: "cat" }],
  },
  {
    phoneme: "d",
    grapheme: "d",
    graphemeType: "Alphabet",
    words: [{ rank: 1, word: "dog" }],
  },
];

beforeEach(() => {
  useGameStore.setState(initialState, false);
  vi.spyOn(Math, "random").mockReturnValue(0);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Game", () => {
  it("renders the progress counter at 0", () => {
    render(
      <Game phonicsList={mockPhonics} play={vi.fn()} showMeaning={vi.fn()} />,
    );
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("renders grapheme cards", () => {
    render(
      <Game phonicsList={mockPhonics} play={vi.fn()} showMeaning={vi.fn()} />,
    );
    const graphemeCards = screen
      .getAllByRole("button")
      .filter((btn) => btn.dataset["testid"]?.startsWith("grapheme-"));
    expect(graphemeCards.length).toBeGreaterThan(0);
  });

  it("renders word cards", () => {
    render(
      <Game phonicsList={mockPhonics} play={vi.fn()} showMeaning={vi.fn()} />,
    );
    const wordCards = screen
      .getAllByRole("button")
      .filter((btn) => btn.dataset["testid"]?.startsWith("word-"));
    expect(wordCards.length).toBeGreaterThan(0);
  });

  it("renders the Line component", () => {
    render(
      <Game phonicsList={mockPhonics} play={vi.fn()} showMeaning={vi.fn()} />,
    );
    expect(screen.getByTestId("line")).toBeInTheDocument();
  });

  it("shows Congratulations when all pairs are matched", () => {
    // 4 columns of 1 card each: indices [1,1,1,1] => completedCount === totalCount
    useGameStore.setState({ graphemeGroupIndex: [1, 1, 1, 1] }, false);
    render(
      <Game phonicsList={mockPhonics} play={vi.fn()} showMeaning={vi.fn()} />,
    );
    expect(screen.getByText(/Congratulations/)).toBeInTheDocument();
    expect(screen.getByText("PLAY AGAIN")).toBeInTheDocument();
  });

  it("resets the game when PLAY AGAIN is clicked", async () => {
    useGameStore.setState({ graphemeGroupIndex: [1, 1, 1, 1] }, false);
    const user = userEvent.setup();
    render(
      <Game phonicsList={mockPhonics} play={vi.fn()} showMeaning={vi.fn()} />,
    );
    await user.click(screen.getByText("PLAY AGAIN"));
    const state = useGameStore.getState();
    expect(state.graphemeGroupIndex).toEqual([0, 0, 0, 0]);
    expect(state.resetCount).toBe(1);
  });

  it("calls showMeaning when a grapheme card is clicked", async () => {
    const user = userEvent.setup();
    const showMeaning = vi.fn();
    render(
      <Game
        phonicsList={mockPhonics}
        play={vi.fn()}
        showMeaning={showMeaning}
      />,
    );
    const graphemeCards = screen
      .getAllByRole("button")
      .filter((btn) => btn.dataset["testid"]?.startsWith("grapheme-"));
    await user.click(graphemeCards[0]);
    expect(showMeaning).toHaveBeenCalled();
  });

  it("calls play when a grapheme card is clicked", async () => {
    const user = userEvent.setup();
    const play = vi.fn();
    render(
      <Game phonicsList={mockPhonics} play={play} showMeaning={vi.fn()} />,
    );
    const graphemeCards = screen
      .getAllByRole("button")
      .filter((btn) => btn.dataset["testid"]?.startsWith("grapheme-"));
    await user.click(graphemeCards[0]);
    expect(play).toHaveBeenCalled();
  });

  it("calls showMeaning when a word card is clicked", async () => {
    const user = userEvent.setup();
    const showMeaning = vi.fn();
    render(
      <Game
        phonicsList={mockPhonics}
        play={vi.fn()}
        showMeaning={showMeaning}
      />,
    );
    const wordCards = screen
      .getAllByRole("button")
      .filter((btn) => btn.dataset["testid"]?.startsWith("word-"));
    await user.click(wordCards[0]);
    expect(showMeaning).toHaveBeenCalled();
  });

  it("advances groups and clears selection when a grapheme and its word match", async () => {
    const user = userEvent.setup();
    render(
      <Game phonicsList={mockPhonics} play={vi.fn()} showMeaning={vi.fn()} />,
    );

    await user.click(screen.getByTestId("grapheme-a"));
    expect(useGameStore.getState().selectedGrapheme).toBe("a");

    await user.click(screen.getByTestId("word-apple"));

    const state = useGameStore.getState();
    expect(state.selectedGrapheme).toBeUndefined();
    expect(state.selectedWord).toBeUndefined();
    expect(state.graphemeGroupIndex.reduce((a, b) => a + b, 0)).toBe(1);
    expect(state.wordGroupIndex.reduce((a, b) => a + b, 0)).toBe(1);
  });

  it("keeps the selection and does not advance when the word does not match", async () => {
    const user = userEvent.setup();
    render(
      <Game phonicsList={mockPhonics} play={vi.fn()} showMeaning={vi.fn()} />,
    );

    await user.click(screen.getByTestId("grapheme-a"));
    await user.click(screen.getByTestId("word-ball"));

    const state = useGameStore.getState();
    expect(state.selectedGrapheme).toBe("a");
    expect(state.selectedWord).toBe("b");
    expect(state.graphemeGroupIndex).toEqual([0, 0, 0, 0]);
    expect(state.wordGroupIndex).toEqual([0, 0, 0, 0]);
  });
});
