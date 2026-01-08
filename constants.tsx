
export const C_SOURCE_CODE = {
  'main.c': `
#include <stdio.h>
#include <stdlib.h>
#include "voting_ds.h"

void displayMenu() {
    printf("\\n--- ONLINE VOTING SYSTEM (C-DS Implementation) ---\\n");
    printf("1. Register New Candidate (Linked List)\\n");
    printf("2. Register New Voter (Hash Table)\\n");
    printf("3. Cast Vote (O(1) Validation)\\n");
    printf("4. Display Final Results (Traversal)\\n");
    printf("5. System Memory Analysis\\n");
    printf("6. Edit Voter Details (Re-hashing)\\n");
    printf("0. Exit Program\\n");
    printf("----------------------------------------------\\n");
    printf("Enter choice: ");
}

int main() {
    int choice, id, newId;
    char name[50], party[50];
    initSystem();

    while(1) {
        displayMenu();
        scanf("%d", &choice);

        switch(choice) {
            case 1:
                printf("Enter Candidate Name: "); scanf("%s", name);
                printf("Enter Party Name: "); scanf("%s", party);
                addCandidate(name, party);
                break;
            case 2:
                printf("Enter Unique Voter ID: "); scanf("%d", &id);
                printf("Enter Voter Name: "); scanf("%s", name);
                registerVoter(id, name);
                break;
            case 3:
                printf("Enter your Voter ID: "); scanf("%d", &id);
                castVote(id);
                break;
            case 4:
                displayResults();
                break;
            case 5:
                systemAnalysis();
                break;
            case 6:
                printf("Enter ID to edit: "); scanf("%d", &id);
                printf("Enter New ID: "); scanf("%d", &newId);
                printf("Enter New Name: "); scanf("%s", name);
                editVoter(id, newId, name);
                break;
            case 0:
                printf("Exiting... Memory freed.\\n");
                exit(0);
            default:
                printf("Invalid choice!\\n");
        }
    }
    return 0;
}`,
  'voting_ds.h': `
#ifndef VOTING_DS_H
#define VOTING_DS_H

#define TABLE_SIZE 10

typedef struct Candidate {
    int id;
    char name[50];
    char party[50];
    int votes;
    struct Candidate* next;
} Candidate;

typedef struct VoterNode {
    int voterId;
    char name[50];
    int hasVoted;
    struct VoterNode* next;
} VoterNode;

void initSystem();
void addCandidate(char* name, char* party);
void registerVoter(int id, char* name);
void castVote(int voterId);
void editVoter(int oldId, int newId, char* newName);
void displayResults();
void systemAnalysis();

#endif`,
  'ds_implementation.c': `
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "voting_ds.h"

Candidate* candidateHead = NULL;
VoterNode* voterTable[TABLE_SIZE];

void initSystem() {
    for(int i=0; i<TABLE_SIZE; i++) voterTable[i] = NULL;
    printf("System Memory Initialized...\\n");
}

int hash(int id) { return id % TABLE_SIZE; }

void editVoter(int oldId, int newId, char* newName) {
    int oldIdx = hash(oldId);
    VoterNode *curr = voterTable[oldIdx], *prev = NULL;

    while(curr != NULL && curr->voterId != oldId) {
        prev = curr;
        curr = curr->next;
    }

    if(curr == NULL) {
        printf("Error: Voter not found.\\n");
        return;
    }

    // Update details
    strcpy(curr->name, newName);
    
    if(oldId != newId) {
        // Handle ID change (Re-hashing)
        if(prev == NULL) voterTable[oldIdx] = curr->next;
        else prev->next = curr->next;

        curr->voterId = newId;
        int newIdx = hash(newId);
        curr->next = voterTable[newIdx];
        voterTable[newIdx] = curr;
        printf("Voter re-hashed to index %d.\\n", newIdx);
    }
}
`
};

export const ALGORITHM_STEPS = [
  { step: 1, title: "Memory Initialization", desc: "Allocate memory for the Hash Table (Voter Registry) and initialize the Candidate Linked List Head as NULL." },
  { step: 2, title: "Candidate Insertion", desc: "Using dynamic memory allocation (malloc), create a node and perform 'Insert at Front' in the linked list (O(1))." },
  { step: 3, title: "Voter Registration", desc: "Compute hash index (ID % TableSize). Insert node into the chain at that index." },
  { step: 4, title: "O(1) Security Check", desc: "Verify voter eligibility by direct indexing into the hash table, traversing only the relevant bucket's chain." },
  { step: 5, title: "Re-hashing Logic", desc: "When modifying a primary key (Voter ID), the entry must be unlinked from its current bucket and re-inserted into the new hash index." },
  { step: 6, title: "Traverse & Tally", desc: "Walk the linked list of candidates to display final results and identify the winner." }
];

export const COMPLEXITY_ANALYSIS = [
  { op: "Candidate Insertion", ds: "Singly Linked List", complexity: "O(1)" },
  { op: "Voter Registration", ds: "Hash Table (Chaining)", complexity: "O(1) Avg" },
  { op: "Eligibility Verification", ds: "Hash Table Lookup", complexity: "O(1) Avg" },
  { op: "Voter Modification", ds: "Lookup + Pointer Update", complexity: "O(1) Avg" }
];
