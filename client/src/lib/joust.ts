
export const roundsFor = (contenders: number) => Math.ceil(Math.log2(contenders));

export const byesFor = (contenders: number) => 2 ** roundsFor(contenders) - contenders;

export const roundName = (round: number, totalRounds: number) => {
    if (round === totalRounds) return 'Final';
    if (round === totalRounds - 1) return 'Semi-Finals';
    return `Round ${round}`;
};
