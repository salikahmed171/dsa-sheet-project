require("dotenv").config();

const mongoose = require("mongoose");
const Topic = require("../src/models/Topic");
const Problem = require("../src/models/Problem");

const SAMPLE_TOPICS = [
    {
        title: "Arrays",
        order: 1,
    },
    {
        title: "Strings",
        order: 2,
    },
    {
        title: "Linked Lists",
        order: 3,
    },
    {
        title: "Trees",
        order: 4,
    },
    {
        title: "Graphs",
        order: 5,
    },
];

const SAMPLE_PROBLEMS = {
    Arrays: [
        {
            title: "Two Sum",
            difficulty: "Easy",
            youtubeLink: "https://www.youtube.com/results?search_query=two+sum+leetcode",
            practiceLink: "https://leetcode.com/problems/two-sum/",
            articleLink: "https://www.geeksforgeeks.org/given-an-array-a-and-a-number-x-check-for-pair-in-array-with-sum-as-x/",
        },
        {
            title: "Reverse Array",
            difficulty: "Easy",
            youtubeLink: "https://www.youtube.com/results?search_query=reverse+array",
            practiceLink: "https://leetcode.com/problems/reverse-string/",
            articleLink: "https://www.geeksforgeeks.org/write-a-program-to-reverse-an-array/",
        },
        {
            title: "Max Subarray Sum (Kadane's Algorithm)",
            difficulty: "Medium",
            youtubeLink: "https://www.youtube.com/results?search_query=kadanes+algorithm",
            practiceLink: "https://leetcode.com/problems/maximum-subarray/",
            articleLink: "https://www.geeksforgeeks.org/largest-sum-contiguous-subarray/",
        },
    ],
    Strings: [
        {
            title: "Reverse String",
            difficulty: "Easy",
            youtubeLink: "https://www.youtube.com/results?search_query=reverse+string",
            practiceLink: "https://leetcode.com/problems/reverse-string/",
            articleLink: "https://www.geeksforgeeks.org/reverse-a-string-in-java/",
        },
        {
            title: "Palindrome Check",
            difficulty: "Easy",
            youtubeLink: "https://www.youtube.com/results?search_query=palindrome+check",
            practiceLink: "https://leetcode.com/problems/valid-palindrome/",
            articleLink: "https://www.geeksforgeeks.org/check-if-a-number-is-palindrome/",
        },
        {
            title: "Longest Common Substring",
            difficulty: "Tough",
            youtubeLink: "https://www.youtube.com/results?search_query=longest+common+substring",
            practiceLink: "https://leetcode.com/problems/longest-common-subsequence/",
            articleLink: "https://www.geeksforgeeks.org/longest-common-substring-dp-29/",
        },
    ],
    "Linked Lists": [
        {
            title: "Reverse Linked List",
            difficulty: "Medium",
            youtubeLink: "https://www.youtube.com/results?search_query=reverse+linked+list",
            practiceLink: "https://leetcode.com/problems/reverse-linked-list/",
            articleLink: "https://www.geeksforgeeks.org/reverse-a-linked-list/",
        },
        {
            title: "Detect Cycle",
            difficulty: "Medium",
            youtubeLink: "https://www.youtube.com/results?search_query=cycle+detection+linked+list",
            practiceLink: "https://leetcode.com/problems/linked-list-cycle/",
            articleLink: "https://www.geeksforgeeks.org/detect-loop-in-a-linked-list/",
        },
        {
            title: "Merge Two Sorted Lists",
            difficulty: "Easy",
            youtubeLink: "https://www.youtube.com/results?search_query=merge+sorted+linked+lists",
            practiceLink: "https://leetcode.com/problems/merge-two-sorted-lists/",
            articleLink: "https://www.geeksforgeeks.org/merge-two-sorted-linked-lists/",
        },
    ],
    Trees: [
        {
            title: "Inorder Traversal",
            difficulty: "Easy",
            youtubeLink: "https://www.youtube.com/results?search_query=inorder+traversal",
            practiceLink: "https://leetcode.com/problems/binary-tree-inorder-traversal/",
            articleLink: "https://www.geeksforgeeks.org/tree-traversals-inorder-preorder-and-postorder/",
        },
        {
            title: "Lowest Common Ancestor",
            difficulty: "Medium",
            youtubeLink: "https://www.youtube.com/results?search_query=lowest+common+ancestor",
            practiceLink: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
            articleLink: "https://www.geeksforgeeks.org/lowest-common-ancestor-in-a-binary-search-tree/",
        },
        {
            title: "Serialize and Deserialize Tree",
            difficulty: "Tough",
            youtubeLink: "https://www.youtube.com/results?search_query=serialize+deserialize+tree",
            practiceLink: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/",
            articleLink: "https://www.geeksforgeeks.org/serialize-deserialize-binary-tree/",
        },
    ],
    Graphs: [
        {
            title: "DFS Traversal",
            difficulty: "Medium",
            youtubeLink: "https://www.youtube.com/results?search_query=dfs+traversal",
            practiceLink: "https://leetcode.com/problems/number-of-islands/",
            articleLink: "https://www.geeksforgeeks.org/depth-first-traversal-for-a-graph/",
        },
        {
            title: "BFS Traversal",
            difficulty: "Medium",
            youtubeLink: "https://www.youtube.com/results?search_query=bfs+traversal",
            practiceLink: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
            articleLink: "https://www.geeksforgeeks.org/breadth-first-traversal-for-a-graph/",
        },
        {
            title: "Dijkstra's Algorithm",
            difficulty: "Tough",
            youtubeLink: "https://www.youtube.com/results?search_query=dijkstra+algorithm",
            practiceLink: "https://leetcode.com/problems/network-delay-time/",
            articleLink: "https://www.geeksforgeeks.org/dijkstras-shortest-path-algorithm-greedy-algo-7/",
        },
    ],
};

async function seedDatabase() {
    try {
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri) {
            throw new Error("MONGODB_URI is not set.");
        }

        await mongoose.connect(mongoUri);
        console.log("[Seed] Connected to MongoDB.");

        await Topic.deleteMany({});
        await Problem.deleteMany({});
        console.log("[Seed] Cleared existing data.");

        const createdTopics = await Topic.insertMany(SAMPLE_TOPICS);
        console.log(`[Seed] Created ${createdTopics.length} topics.`);

        let totalProblems = 0;
        for (const topic of createdTopics) {
            const problems = SAMPLE_PROBLEMS[topic.title];
            if (problems) {
                const problemsWithTopic = problems.map((p) => ({
                    ...p,
                    topicId: topic._id,
                }));
                await Problem.insertMany(problemsWithTopic);
                totalProblems += problems.length;
            }
        }

        console.log(`[Seed] Created ${totalProblems} problems.`);
        console.log("[Seed] Database seeded successfully.");

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error("[Seed] Error:", error.message);
        process.exit(1);
    }
}

seedDatabase();
