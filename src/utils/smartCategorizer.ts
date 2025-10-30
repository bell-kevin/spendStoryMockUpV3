import { Transaction, Priority } from '../types';

const UNIVERSAL_CATEGORIES: { [key: string]: { keywords: string[]; priority: number } } = {
  'Salary & Income': {
    keywords: ['payroll', 'salary', 'automatic deposit', 'weber state payroll', 'davis schools reg salary'],
    priority: 1
  },
  'Mortgage & Rent': {
    keywords: ['rocket mortgage', 'mortgage', 'mtg pymts', 'rent payment'],
    priority: 2
  },
  'Utilities': {
    keywords: ['rockymtn/pacific power', 'dominion energy', 'clearfield city', 'utopia fiber', 'power bill', 'utility'],
    priority: 3
  },
  'Groceries': {
    keywords: ['smiths', 'smith', 'winco', 'good earth foods', 'costco whse', 'wal-mart', 'walmart'],
    priority: 4
  },
  'Restaurants & Dining': {
    keywords: ['taste of india', 'crown burgers', 'costa vida', 'red fort cuisine', 'apollo burger', 'rancheritos mexican', 'arbys', 'qdoba', 'mandarin restaurant', 'tandoori oven', 'chipotle', 'cafe zupas', 'jimmy johns', 'jack in the box', 'five guys', 'red robin', 'mcdonald', "mcdonald's", 'weber state university', 'weber state - qdoba', 'vessel kitchen', 'nothing bundt cakes'],
    priority: 5
  },
  'Gas Stations': {
    keywords: ['maverik', 'smiths-fuel', 'smiths fuel', 'nitro card'],
    priority: 6
  },
  'Auto Service & Repair': {
    keywords: ['les schwab tires', 'clearfield velocity car w', 'take 5 oil change', 'tunex complete automotive', 'safelite autoglass', 'tony divino toyota'],
    priority: 7
  },
  'Health & Medical': {
    keywords: ['layton parkway clinic', 'u of u health', 'iverson-martineau dental', 'layton hospital', "st mark's hosp", 'ar management phreesia', 'pt *national dme', 'ih call center', 'body works healing', 'usaa.com pay ext life'],
    priority: 8
  },
  'Donations & Tithing': {
    keywords: ['ch jesuschrist donation', 'donation'],
    priority: 9
  },
  'Internet & Phone': {
    keywords: ['google fi', 'py *sumofiber', 'sumofiber'],
    priority: 10
  },
  'Insurance': {
    keywords: ['state farm ro', 'state farm', 'insurance'],
    priority: 11
  },
  'Subscriptions': {
    keywords: ['openai *chatgpt subscr', 'bolt (by stackblitz)', 'xai llc x.ai/about', 'netflix', 'spotify'],
    priority: 12
  },
  'Education & Tuition': {
    keywords: ['weber state univ purchase', 'weber st university bus', 'wsu paylock', 'weber state star'],
    priority: 13
  },
  'Home Improvement': {
    keywords: ['home depot', 'lowes', "lowe's", 'j&j nursery', 'qualls chem-dry', 'frodsham better lawns'],
    priority: 14
  },
  'Shopping & Retail': {
    keywords: ['amazon.com', 'amazon mktpl', 'walmart', 'wal-mart', 'target'],
    priority: 15
  },
  'Entertainment & Recreation': {
    keywords: ['hidden cove', 'hiddden cove', 'thurgood creamery', "zeppe's italian ice", 'coldstone', 'utah hogle zoo', 'day farms'],
    priority: 16
  },
  'Personal Care': {
    keywords: ['velocity car w', 'fayes laundry', 'linda ashment'],
    priority: 17
  },
  'Transportation & Travel': {
    keywords: ['enterprise rent-a-car', 'adams avenue parkway'],
    priority: 18
  },
  'Professional Services': {
    keywords: ['western appliance', 'speedi pack-n-ship'],
    priority: 19
  },
  'Miscellaneous Services': {
    keywords: ['warrens', 'taggart', 'inside tract', 'utah- mved', 'magic stuff', 'global healing', 'epg*grad images', 'sheet music plus', 'jewelry by design', 'sweetcakebakeshop'],
    priority: 20
  },
  'Transfers': {
    keywords: ['funds transfer', 'mobile banking funds transfer', 'online banking funds transfer'],
    priority: 100
  },
};

function findBestUniversalCategory(description: string): string | null {
  const descLower = description.toLowerCase();
  let bestMatch: string | null = null;
  let bestPriority = Infinity;
  let maxMatchScore = 0;

  for (const [category, { keywords, priority }] of Object.entries(UNIVERSAL_CATEGORIES)) {
    let matchScore = 0;
    let longestMatch = 0;

    for (const keyword of keywords) {
      if (descLower.includes(keyword.toLowerCase())) {
        matchScore += 1;
        longestMatch = Math.max(longestMatch, keyword.length);
      }
    }

    if (matchScore > 0) {
      const totalScore = matchScore * 1000 + longestMatch;

      if (totalScore > maxMatchScore || (totalScore === maxMatchScore && priority < bestPriority)) {
        maxMatchScore = totalScore;
        bestMatch = category;
        bestPriority = priority;
      }
    }
  }

  return bestMatch;
}

function findMatchingPriority(description: string, priorities: Priority[]): string | null {
  const descLower = description.toLowerCase();

  for (const priority of priorities) {
    const priorityNameLower = priority.name.toLowerCase();

    if (descLower.includes(priorityNameLower)) {
      return priority.name;
    }
  }

  return null;
}

export function smartCategorizeTransactions(
  transactions: Transaction[],
  priorities: Priority[]
): Transaction[] {
  return transactions.map(t => {
    if (t.isNonNegotiable) {
      return t;
    }

    if (t.category && t.category !== 'Uncategorized') {
      return t;
    }

    const priorityMatch = findMatchingPriority(t.description, priorities);
    if (priorityMatch) {
      return { ...t, category: priorityMatch };
    }

    const universalCategory = findBestUniversalCategory(t.description);
    if (universalCategory) {
      return { ...t, category: universalCategory };
    }

    return { ...t, category: 'Uncategorized' };
  });
}
