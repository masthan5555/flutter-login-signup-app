import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';

class AuthService {
  static Database? _db;

  static Future<Database> get db async {
    if (_db != null) return _db!;
    _db = await initDb();
    return _db!;
  }

  static Future<Database> initDb() async {
    try {
      final databasesPath = await getDatabasesPath();
      final path = join(databasesPath, 'users.db');

      return await openDatabase(
        path,
        version: 1,
        onCreate: (db, version) async {
          await db.execute(
            'CREATE TABLE users('
            'id INTEGER PRIMARY KEY AUTOINCREMENT, '
            'email TEXT UNIQUE, '
            'password TEXT)',
          );
        },
      );
    } catch (e) {
      print("Database initialization error: $e");
      rethrow;
    }
  }

  static Future<bool> signUp(String email, String password) async {
    final dbClient = await db;
    try {
      await dbClient.insert(
        'users',
        {'email': email, 'password': password},
        conflictAlgorithm: ConflictAlgorithm.fail, // fail on duplicate
      );
      return true;
    } catch (e) {
      print("Sign up error: $e");
      return false; // duplicate email or error
    }
  }

  static Future<bool> login(String email, String password) async {
    final dbClient = await db;
    final res = await dbClient.query(
      'users',
      where: 'email = ? AND password = ?',
      whereArgs: [email, password],
    );
    return res.isNotEmpty;
  }
}
