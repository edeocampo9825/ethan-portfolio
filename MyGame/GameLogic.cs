using System;
using System.Collections.Generic;

namespace FightingGameGUI
{
    public enum PlayerAction
    {
        Basic,
        Special,
        Defend
    }

    public class AttackMove
    {
        public string Name { get; }
        public int BaseDamage { get; }
        public int Accuracy { get; }

        public AttackMove(string name, int baseDamage, int accuracy)
        {
            Name = name;
            BaseDamage = baseDamage;
            Accuracy = accuracy;
        }
    }

    public class Charact
    {
        public string Name { get; }
        public int MaxHealth { get; }
        public int Health { get; set; }
        public bool Defendpoba { get; set; }

        public AttackMove BasicMove { get; }
        public AttackMove SpecialMove { get; }

        public Charact(
            string name,
            int maxHealth,
            AttackMove basicMove,
            AttackMove specialMove)
        {
            Name = name;
            MaxHealth = maxHealth;
            Health = maxHealth;
            BasicMove = basicMove;
            SpecialMove = specialMove;
            Defendpoba = false;
        }

        public void Reset()
        {
            Health = MaxHealth;
            Defendpoba = false;
        }
    }

    public class GameEngine
    {
        // Player = Minjay
        // Opponent = Ethan
        public Charact Player { get; }
        public Charact Opponent { get; }

        public int MaxRounds { get; }
        public int RoundCount { get; private set; }

        public int PlayerWins { get; private set; }
        public int OpponentWins { get; private set; }

        // true = Minjay's turn
        // false = Ethan's turn
        public bool IsPlayerTurn { get; private set; }

        // Information used by MainForm for animations
        public bool LastAttackerWasPlayer { get; private set; }
        public PlayerAction LastAction { get; private set; }
        public bool LastActionHit { get; private set; }
        public int LastDamageDealt { get; private set; }

        public bool RoundOver =>
            Player.Health <= 0 || Opponent.Health <= 0;

        public bool MatchOver =>
            RoundCount >= MaxRounds ||
            PlayerWins > MaxRounds / 2 ||
            OpponentWins > MaxRounds / 2;

        public Charact RoundWinner
        {
            get
            {
                if (Opponent.Health <= 0)
                    return Player;

                if (Player.Health <= 0)
                    return Opponent;

                return null;
            }
        }

        public Charact MatchWinner =>
            PlayerWins > OpponentWins ? Player : Opponent;

        private static readonly Random rng = new Random();

        public GameEngine(
            Charact player,
            Charact opponent,
            int maxRounds)
        {
            Player = player;
            Opponent = opponent;

            MaxRounds = maxRounds;

            RoundCount = 0;
            PlayerWins = 0;
            OpponentWins = 0;

            IsPlayerTurn = true;
        }

        public void StartNewRound()
        {
            RoundCount++;

            Player.Reset();
            Opponent.Reset();

            // Minjay always starts the round
            IsPlayerTurn = true;

            LastActionHit = false;
            LastDamageDealt = 0;
        }

        public string CurrentTurnName =>
            IsPlayerTurn ? Player.Name : Opponent.Name;

        // =====================================================
        // MANUAL TURN SYSTEM
        // =====================================================

        public List<string> ExecuteTurn(PlayerAction action)
        {
            var logs = new List<string>();

            Charact attacker =
                IsPlayerTurn ? Player : Opponent;

            Charact defender =
                IsPlayerTurn ? Opponent : Player;

            LastAttackerWasPlayer = IsPlayerTurn;
            LastAction = action;
            LastActionHit = false;
            LastDamageDealt = 0;

            // Remove attacker's previous guard
            attacker.Defendpoba = false;

            ExecuteAction(
                attacker,
                defender,
                action,
                logs);

            if (defender.Health <= 0)
            {
                logs.Add(
                    $"{defender.Name} is knocked out!");

                if (IsPlayerTurn)
                    PlayerWins++;
                else
                    OpponentWins++;
            }
            else
            {
                // Switch to the other HUMAN player.
                IsPlayerTurn = !IsPlayerTurn;
            }

            return logs;
        }

        private void ExecuteAction(
            Charact attacker,
            Charact defender,
            PlayerAction action,
            List<string> logs)
        {
            switch (action)
            {
                case PlayerAction.Defend:

                    attacker.Defendpoba = true;

                    logs.Add(
                        $"{attacker.Name} takes a defensive stance!");

                    break;

                case PlayerAction.Basic:
                case PlayerAction.Special:

                    AttackMove move =
                        action == PlayerAction.Basic
                        ? attacker.BasicMove
                        : attacker.SpecialMove;

                    int roll = rng.Next(1, 101);

                    if (roll <= move.Accuracy)
                    {
                        int damage = move.BaseDamage;

                        if (defender.Defendpoba)
                        {
                            damage /= 2;

                            logs.Add(
                                $"{attacker.Name} used {move.Name}! " +
                                $"{defender.Name} blocked and took " +
                                $"{damage} damage.");
                        }
                        else
                        {
                            logs.Add(
                                $"{attacker.Name} used {move.Name} " +
                                $"for {damage} damage!");
                        }

                        defender.Health =
                            Math.Max(
                                0,
                                defender.Health - damage);

                        LastActionHit = true;
                        LastDamageDealt = damage;
                    }
                    else
                    {
                        logs.Add(
                            $"{attacker.Name} tried to use " +
                            $"{move.Name}, but missed!");

                        LastActionHit = false;
                        LastDamageDealt = 0;
                    }

                    break;
            }
        }

        public void AdvanceRound()
        {
            if (!MatchOver)
                StartNewRound();
        }
    }
}